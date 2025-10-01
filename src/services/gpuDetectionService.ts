import { spawn } from 'child_process';
import { logger } from '../utils/logger';

export interface GPUCapabilities {
  nvencAvailable: boolean;
  cudaAvailable: boolean;
  gpuModel?: string;
  nvencVersion?: string;
  cudaVersion?: string;
  recommendedEncoder: 'h264_nvenc' | 'hevc_nvenc' | 'libx264' | 'libx265';
  recommendedHwaccel?: 'cuda' | 'none';
}

export class GPUDetectionService {
  private capabilities: GPUCapabilities | null = null;
  private detectionAttempted: boolean = false;

  async detectGPUCapabilities(): Promise<GPUCapabilities> {
    if (this.capabilities && this.detectionAttempted) {
      return this.capabilities;
    }

    logger.info('🔍 Detecting GPU capabilities...');

    const ffmpegEncoders = await this.detectFFmpegEncoders();
    const nvidiaSmi = await this.detectNvidiaSmi();

    const nvencAvailable = ffmpegEncoders.h264_nvenc || ffmpegEncoders.hevc_nvenc;
    const cudaAvailable = nvidiaSmi.available;

    this.capabilities = {
      nvencAvailable,
      cudaAvailable,
      gpuModel: nvidiaSmi.gpuModel,
      nvencVersion: nvidiaSmi.nvencVersion,
      cudaVersion: nvidiaSmi.cudaVersion,
      recommendedEncoder: this.determineRecommendedEncoder(nvencAvailable, ffmpegEncoders),
      recommendedHwaccel: cudaAvailable ? 'cuda' : 'none'
    };

    this.detectionAttempted = true;

    if (nvencAvailable && cudaAvailable) {
      logger.info(`✅ GPU Detectada: ${nvidiaSmi.gpuModel || 'NVIDIA GPU'}`, {
        encoder: this.capabilities.recommendedEncoder,
        hwaccel: this.capabilities.recommendedHwaccel,
        nvencVersion: nvidiaSmi.nvencVersion,
        cudaVersion: nvidiaSmi.cudaVersion
      });
    } else {
      logger.info('💻 GPU NVIDIA não detectada - usando CPU (libx264)', {
        encoder: this.capabilities.recommendedEncoder,
        hwaccel: this.capabilities.recommendedHwaccel
      });
    }

    return this.capabilities;
  }

  private async detectFFmpegEncoders(): Promise<{
    h264_nvenc: boolean;
    hevc_nvenc: boolean;
    av1_nvenc: boolean;
  }> {
    return new Promise((resolve) => {
      const ffmpeg = spawn('ffmpeg', ['-encoders']);

      let output = '';

      ffmpeg.stdout.on('data', (data) => {
        output += data.toString();
      });

      ffmpeg.stderr.on('data', (data) => {
        output += data.toString();
      });

      ffmpeg.on('close', () => {
        const encoders = {
          h264_nvenc: output.includes('h264_nvenc'),
          hevc_nvenc: output.includes('hevc_nvenc'),
          av1_nvenc: output.includes('av1_nvenc')
        };

        logger.debug('FFmpeg encoders detected', encoders);
        resolve(encoders);
      });

      ffmpeg.on('error', () => {
        logger.warn('Failed to detect FFmpeg encoders');
        resolve({
          h264_nvenc: false,
          hevc_nvenc: false,
          av1_nvenc: false
        });
      });
    });
  }

  private async detectNvidiaSmi(): Promise<{
    available: boolean;
    gpuModel?: string;
    nvencVersion?: string;
    cudaVersion?: string;
  }> {
    return new Promise((resolve) => {
      const nvidiaSmi = spawn('nvidia-smi', [
        '--query-gpu=name,driver_version',
        '--format=csv,noheader'
      ]);

      let output = '';

      nvidiaSmi.stdout.on('data', (data) => {
        output += data.toString();
      });

      nvidiaSmi.on('close', (code) => {
        if (code === 0 && output.trim()) {
          const [gpuModel, driverVersion] = output.trim().split(',').map(s => s.trim());

          logger.debug('nvidia-smi detected', {
            gpuModel,
            driverVersion
          });

          resolve({
            available: true,
            gpuModel,
            nvencVersion: driverVersion,
            cudaVersion: driverVersion // Simplified - driver version correlates with CUDA support
          });
        } else {
          logger.debug('nvidia-smi not available or no GPU detected');
          resolve({ available: false });
        }
      });

      nvidiaSmi.on('error', () => {
        logger.debug('nvidia-smi command not found');
        resolve({ available: false });
      });
    });
  }

  private determineRecommendedEncoder(
    nvencAvailable: boolean,
    encoders: { h264_nvenc: boolean; hevc_nvenc: boolean }
  ): 'h264_nvenc' | 'hevc_nvenc' | 'libx264' | 'libx265' {
    if (nvencAvailable) {
      // Prefer h264_nvenc for better quality/speed balance
      if (encoders.h264_nvenc) {
        return 'h264_nvenc';
      }
      if (encoders.hevc_nvenc) {
        return 'hevc_nvenc';
      }
    }

    // Fallback to CPU encoders
    return 'libx264';
  }

  getCapabilities(): GPUCapabilities | null {
    return this.capabilities;
  }
}

// Export singleton instance
export const gpuDetectionService = new GPUDetectionService();
