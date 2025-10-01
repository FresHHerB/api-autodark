import { spawn } from 'child_process';
import os from 'os';
import { logger } from '../utils/logger';

export interface SystemInfo {
  cpu: {
    model: string;
    cores: number;
    threads: number;
    architecture: string;
  };
  memory: {
    total: string;
    free: string;
  };
  platform: {
    os: string;
    release: string;
    hostname: string;
  };
}

export class SystemInfoService {
  async getSystemInfo(): Promise<SystemInfo> {
    const cpus = os.cpus();
    const cpuModel = cpus[0]?.model || 'Unknown CPU';
    const totalMemory = (os.totalmem() / (1024 ** 3)).toFixed(2);
    const freeMemory = (os.freemem() / (1024 ** 3)).toFixed(2);

    return {
      cpu: {
        model: cpuModel,
        cores: os.cpus().length,
        threads: os.cpus().length, // Node.js reports logical cores
        architecture: os.arch()
      },
      memory: {
        total: `${totalMemory} GB`,
        free: `${freeMemory} GB`
      },
      platform: {
        os: `${os.type()} ${os.release()}`,
        release: os.release(),
        hostname: os.hostname()
      }
    };
  }

  async getCudaVersion(): Promise<string | null> {
    return new Promise((resolve) => {
      // Try nvcc first (CUDA Toolkit)
      const nvcc = spawn('nvcc', ['--version']);

      let output = '';

      nvcc.stdout.on('data', (data) => {
        output += data.toString();
      });

      nvcc.on('close', (code) => {
        if (code === 0) {
          const versionMatch = output.match(/release ([\d.]+)/);
          if (versionMatch && versionMatch[1]) {
            resolve(versionMatch[1]);
            return;
          }
        }

        // Fallback to nvidia-smi
        this.getCudaVersionFromNvidiaSmi().then(resolve);
      });

      nvcc.on('error', () => {
        // Fallback to nvidia-smi
        this.getCudaVersionFromNvidiaSmi().then(resolve);
      });
    });
  }

  private async getCudaVersionFromNvidiaSmi(): Promise<string | null> {
    return new Promise((resolve) => {
      const nvidiaSmi = spawn('nvidia-smi');

      let output = '';

      nvidiaSmi.stdout.on('data', (data) => {
        output += data.toString();
      });

      nvidiaSmi.on('close', (code) => {
        if (code === 0) {
          // Extract CUDA version from nvidia-smi output
          const cudaMatch = output.match(/CUDA Version:\s*([\d.]+)/);
          if (cudaMatch && cudaMatch[1]) {
            resolve(cudaMatch[1]);
            return;
          }
        }
        resolve(null);
      });

      nvidiaSmi.on('error', () => {
        resolve(null);
      });
    });
  }

  async getFFmpegVersion(): Promise<{ version: string; hasNvenc: boolean; hasCuda: boolean } | null> {
    return new Promise((resolve) => {
      const ffmpeg = spawn('ffmpeg', ['-version']);

      let output = '';

      ffmpeg.stdout.on('data', (data) => {
        output += data.toString();
      });

      ffmpeg.on('close', (code) => {
        if (code === 0) {
          const versionMatch = output.match(/ffmpeg version ([^\s]+)/);
          const hasNvenc = output.toLowerCase().includes('--enable-nvenc') ||
                          output.toLowerCase().includes('--enable-libnpp');
          const hasCuda = output.toLowerCase().includes('--enable-cuda');

          if (versionMatch && versionMatch[1]) {
            resolve({
              version: versionMatch[1],
              hasNvenc,
              hasCuda
            });
            return;
          }
        }
        resolve(null);
      });

      ffmpeg.on('error', () => {
        resolve(null);
      });
    });
  }

  async logSystemInfo(): Promise<void> {
    const info = await this.getSystemInfo();
    const cudaVersion = await this.getCudaVersion();
    const ffmpegInfo = await this.getFFmpegVersion();

    logger.info('💻 Sistema detectado:', {
      cpu: `${info.cpu.model} (${info.cpu.cores} cores)`,
      memory: `${info.memory.total} total, ${info.memory.free} disponível`,
      os: info.platform.os,
      architecture: info.cpu.architecture
    });

    if (ffmpegInfo) {
      const features: string[] = [];
      if (ffmpegInfo.hasNvenc) features.push('NVENC');
      if (ffmpegInfo.hasCuda) features.push('CUDA');

      const featuresStr = features.length > 0 ? ` [${features.join(', ')}]` : '';
      logger.info(`🎬 FFmpeg: v${ffmpegInfo.version}${featuresStr}`);
    } else {
      logger.warn('⚠️ FFmpeg não detectado no sistema');
    }

    if (cudaVersion) {
      logger.info(`🎮 CUDA Toolkit: v${cudaVersion}`);
    }
  }
}

// Export singleton instance
export const systemInfoService = new SystemInfoService();
