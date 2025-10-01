import { promises as fs } from 'fs';
import { join } from 'path';
import { config } from '../config/env';
import { logger } from '../utils/logger';

export class CleanupService {
  private cleanupIntervalId: NodeJS.Timeout | null = null;
  private readonly cleanupIntervalMs = 60 * 60 * 1000; // 1 hour

  constructor() {
    if (config.cleanup.autoCleanupTempFiles) {
      this.startCleanupScheduler();
    }
  }

  startCleanupScheduler(): void {
    logger.info('🧹 Starting automatic file cleanup scheduler', {
      intervalHours: this.cleanupIntervalMs / (60 * 60 * 1000),
      outputMaxAgeHours: config.cleanup.tempFileMaxAgeHours,
      tempDir: config.directories.temp,
      outputDir: config.directories.output,
      policy: 'Temp files deleted immediately, Output files kept for 24h'
    });

    this.cleanupIntervalId = setInterval(async () => {
      try {
        await this.cleanupOldOutputFiles();
      } catch (error) {
        logger.error('❌ Cleanup scheduler error', {
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }, this.cleanupIntervalMs);

    // Run initial cleanup
    this.cleanupOldOutputFiles().catch(error => {
      logger.error('❌ Initial cleanup error', {
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    });
  }

  stopCleanupScheduler(): void {
    if (this.cleanupIntervalId) {
      clearInterval(this.cleanupIntervalId);
      this.cleanupIntervalId = null;
      logger.info('🛑 Stopped automatic file cleanup scheduler');
    }
  }

  async cleanupOldOutputFiles(): Promise<void> {
    const startTime = Date.now();
    logger.info('🧹 Starting cleanup of old output files (24h retention)', {
      maxAgeHours: config.cleanup.tempFileMaxAgeHours
    });

    const maxAgeMs = config.cleanup.tempFileMaxAgeHours * 60 * 60 * 1000;
    const cutoffTime = Date.now() - maxAgeMs;

    // Clean output files only (videos and other processed outputs older than 24h)
    const outputStats = await this.cleanupDirectory(
      config.directories.output,
      cutoffTime,
      'output'
    );

    const processingTime = Date.now() - startTime;

    logger.info('✅ Output files cleanup completed', {
      processingTimeMs: processingTime,
      totalFilesChecked: outputStats.filesChecked,
      totalFilesDeleted: outputStats.filesDeleted,
      totalSizeDeletedMB: Math.round(outputStats.sizeDeleted / 1024 / 1024 * 100) / 100
    });
  }

  private async cleanupDirectory(
    directory: string,
    cutoffTime: number,
    type: 'temp' | 'output'
  ): Promise<{ filesChecked: number; filesDeleted: number; sizeDeleted: number }> {
    let filesChecked = 0;
    let filesDeleted = 0;
    let sizeDeleted = 0;

    try {
      const files = await fs.readdir(directory);

      for (const file of files) {
        try {
          const filePath = join(directory, file);
          const stats = await fs.stat(filePath);

          if (stats.isFile()) {
            filesChecked++;

            if (stats.mtimeMs < cutoffTime) {
              await fs.unlink(filePath);
              filesDeleted++;
              sizeDeleted += stats.size;

              logger.debug(`🗑️ Deleted old ${type} file`, {
                filePath,
                ageHours: Math.round((Date.now() - stats.mtimeMs) / (60 * 60 * 1000) * 100) / 100,
                sizeMB: Math.round(stats.size / 1024 / 1024 * 100) / 100
              });
            }
          }
        } catch (error) {
          logger.warn(`⚠️ Failed to process ${type} file`, {
            file,
            directory,
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      }

      logger.debug(`📂 Processed ${type} directory`, {
        directory,
        filesChecked,
        filesDeleted,
        sizeDeletedMB: Math.round(sizeDeleted / 1024 / 1024 * 100) / 100
      });

    } catch (error) {
      logger.error(`❌ Failed to read ${type} directory`, {
        directory,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }

    return { filesChecked, filesDeleted, sizeDeleted };
  }

  async manualCleanup(): Promise<void> {
    logger.info('🧹 Manual cleanup triggered');
    await this.cleanupOldOutputFiles();
  }

  getCleanupStatus(): {
    isRunning: boolean;
    maxAgeHours: number;
    intervalHours: number;
    directories: string[];
  } {
    return {
      isRunning: this.cleanupIntervalId !== null,
      maxAgeHours: config.cleanup.tempFileMaxAgeHours,
      intervalHours: this.cleanupIntervalMs / (60 * 60 * 1000),
      directories: [config.directories.temp, config.directories.output]
    };
  }
}

// Export singleton instance
export const cleanupService = new CleanupService();
