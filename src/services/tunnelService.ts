import { Tunnel } from 'cloudflared';
import { logger } from '../utils/logger';
import { config } from '../config/env';

export class TunnelService {
  private tunnel: any = null;
  private isActive: boolean = false;
  private publicUrl: string | null = null;

  async startTunnel(): Promise<string | null> {
    try {
      // Only start tunnel in development mode
      if (config.nodeEnv !== 'development') {
        logger.info('🌐 Tunnel not started - only available in development mode');
        return null;
      }

      logger.info('🚇 Starting Cloudflare Tunnel...');
      logger.info('⏳ Downloading cloudflared binary if needed (first run may take a moment)...');

      // Check if we have a token for authenticated tunnel
      if (config.cloudflare.tunnelToken) {
        logger.info('🔑 Using authenticated Cloudflare Tunnel with token');

        // Create authenticated tunnel with token
        this.tunnel = Tunnel.withToken(config.cloudflare.tunnelToken, {
          '--url': `http://localhost:${config.port}`
        });
      } else {
        logger.info('🌐 Using TryCloudflare quick tunnel (no authentication)');

        // Create quick tunnel using Cloudflare's TryCloudflare service
        // No login required - completely free
        this.tunnel = Tunnel.quick(`http://localhost:${config.port}`);
      }

      // Wait for the URL to be available
      const url = await new Promise<string>((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Timeout waiting for tunnel URL'));
        }, 60000); // 60 second timeout

        this.tunnel.once('url', (tunnelUrl: string) => {
          clearTimeout(timeout);
          resolve(tunnelUrl);
        });

        this.tunnel.once('error', (err: Error) => {
          clearTimeout(timeout);
          reject(err);
        });
      });

      this.isActive = true;
      this.publicUrl = url;

      logger.info('🌍 ========================================');
      logger.info('🌍 CLOUDFLARE TUNNEL ACTIVE!');
      logger.info(`🌍 Public URL: ${this.publicUrl}`);
      logger.info(`🌍 Local: http://localhost:${config.port}`);
      logger.info(`🌍 Type: ${config.cloudflare.tunnelToken ? 'Authenticated (Token)' : 'TryCloudflare (Free)'}`);
      logger.info('🌍 ========================================');
      logger.info('');
      logger.info('📡 PUBLIC ENDPOINTS:');
      logger.info(`   - Video Caption: ${this.publicUrl}/video/caption`);
      logger.info(`   - Video Img2Vid: ${this.publicUrl}/video/img2vid`);
      logger.info(`   - Video Health: ${this.publicUrl}/video/health`);
      logger.info(`   - Tunnel Status: ${this.publicUrl}/tunnel/status`);
      logger.info('🌍 ========================================');
      if (config.cloudflare.tunnelToken) {
        logger.info('🔐 Authenticated tunnel - Persistent & Secure');
      } else {
        logger.info('✨ Free tunnel via Cloudflare TryCloudflare - No login required!');
      }
      logger.info('🌍 ========================================');
      logger.info('');

      // Handle tunnel events
      this.tunnel.on('close', () => {
        logger.warn('🚇 Cloudflare Tunnel closed');
        this.isActive = false;
        this.publicUrl = null;
      });

      this.tunnel.on('error', (err: Error) => {
        logger.error('🚇 Cloudflare Tunnel error:', {
          error: err.message
        });
        this.isActive = false;
        this.publicUrl = null;
      });

      // Log connection info
      this.tunnel.on('connected', (connection: any) => {
        logger.info('🔗 Cloudflare Tunnel connection established', {
          location: connection.location,
          id: connection.id
        });
      });

      return this.publicUrl;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error('❌ Failed to start Cloudflare Tunnel:', {
        error: errorMessage
      });
      this.isActive = false;
      this.publicUrl = null;
      return null;
    }
  }

  async stopTunnel(): Promise<void> {
    if (this.tunnel) {
      try {
        logger.info('🚇 Stopping Cloudflare Tunnel...');

        // Stop the tunnel process
        await this.tunnel.stop();

        this.tunnel = null;
        this.isActive = false;
        this.publicUrl = null;

        logger.info('✅ Cloudflare Tunnel stopped');
      } catch (error) {
        logger.error('❌ Error stopping Cloudflare Tunnel:', {
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }
  }

  getTunnelStatus(): { isActive: boolean; url: string | null } {
    return {
      isActive: this.isActive,
      url: this.publicUrl
    };
  }
}

export const tunnelService = new TunnelService();
