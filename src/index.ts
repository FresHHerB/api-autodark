import app from './app';
import { config } from './config/env';
import { logger } from './utils/logger';
import { cleanupService } from './services/cleanupService';
import { systemInfoService } from './services/systemInfoService';
import { tunnelService } from './services/tunnelService';

const gracefulShutdown = async (signal: string): Promise<void> => {
  logger.info(`📴 Shutdown gracioso iniciado - Signal: ${signal} - Uptime: ${process.uptime().toFixed(2)}s`);

  // Stop tunnel service
  await tunnelService.stopTunnel();

  // Stop cleanup service
  cleanupService.stopCleanupScheduler();

  server.close((err) => {
    if (err) {
      logger.error(`❌ Erro ao fechar servidor: ${err.message}`);
      process.exit(1);
    }

    logger.info(`✅ Servidor fechado com sucesso - Uptime: ${process.uptime().toFixed(2)}s`);

    setTimeout(() => {
      logger.warn('⚠️ Forçando shutdown por timeout (30s)');
      process.exit(1);
    }, 30000);

    process.exit(0);
  });
};

const server = app.listen(config.port, '0.0.0.0', async () => {
  logger.info(`🚀 AutoDark Video API iniciada - Port:${config.port} Env:${config.nodeEnv} PID:${process.pid}`);

  // Log system information
  await systemInfoService.logSystemInfo();

  logger.info(`⚙️ Cleanup: Arquivos temp excluídos imediatamente, Output mantido por ${config.cleanup.tempFileMaxAgeHours}h`);

  logger.info(`⚙️ Rate Limit: ${config.rateLimit.maxRequests} req/${config.rateLimit.windowMs / 60000}min`);

  logger.info(`🌍 Servidor LOCAL em http://0.0.0.0:${config.port}`);
  logger.info(`📡 Endpoints: POST /video/caption, POST /video/img2vid, GET /video/health`);

  // Log cleanup service status
  const cleanupStatus = cleanupService.getCleanupStatus();
  logger.info(`🧹 Cleanup Service: ${cleanupStatus.isRunning ? 'Ativo' : 'Inativo'} - Output Max Age: ${cleanupStatus.maxAgeHours}h - Interval: ${cleanupStatus.intervalHours}h`);

  // Start Cloudflare Tunnel to expose API publicly
  logger.info('🚇 Initiating tunnel service...');
  try {
    const tunnelUrl = await tunnelService.startTunnel();
    if (tunnelUrl) {
      logger.info(`✅ Tunnel successfully started: ${tunnelUrl}`);
    } else {
      logger.warn('⚠️ Tunnel was not started (check NODE_ENV or tunnel configuration)');
    }
  } catch (error) {
    logger.error('❌ Failed to start tunnel:', error);
  }
});

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

process.on('uncaughtException', (error) => {
  logger.error(`💥 Exceção não tratada - PID:${process.pid} - ${error.message}`);
  logger.debug('Stack trace:', { stack: error.stack });
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  const errorMsg = reason instanceof Error ? reason.message : String(reason);
  logger.error(`💥 Promise rejeitada - PID:${process.pid} - ${errorMsg}`);
  logger.debug('Promise details:', {
    stack: reason instanceof Error ? reason.stack : 'N/A',
    promise: promise.toString()
  });
  process.exit(1);
});

export default server;
