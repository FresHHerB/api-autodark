import winston from 'winston';
import { config } from '../config/env';
import path from 'path';
import fs from 'fs';

if (!fs.existsSync(config.directories.logs)) {
  fs.mkdirSync(config.directories.logs, { recursive: true });
}

const logFormat = winston.format.combine(
  winston.format.timestamp({
    format: 'YYYY-MM-DD HH:mm:ss'
  }),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

const consoleFormat = winston.format.combine(
  winston.format.timestamp({
    format: 'HH:mm:ss'
  }),
  winston.format.colorize(),
  winston.format.printf(({ timestamp, level, message, service, requestId, phase, ...meta }) => {
    const messageStr = String(message);
    let baseLog = `${timestamp}`;

    // Add request indicator for better tracking
    if (requestId) {
      const shortRequestId = String(requestId).substring(0, 8);
      baseLog += ` [${shortRequestId}]`;
    }

    // Add phase for better flow tracking
    if (phase) {
      baseLog += ` {${phase}}`;
    }

    baseLog += ` ${level} ${messageStr}`;

    // Show metadata only for important logs or when specifically needed
    const shouldShowMeta = Object.keys(meta).length > 0 && (
      messageStr.includes('INICIANDO') ||
      messageStr.includes('CONCLUÍDO') ||
      messageStr.includes('FALHOU') ||
      messageStr.includes('processamento') ||
      level.includes('error') ||
      level.includes('warn')
    );

    if (shouldShowMeta) {
      // Format metadata more cleanly
      const cleanMeta = Object.fromEntries(
        Object.entries(meta).filter(([key]) => !['service', 'timestamp'].includes(key))
      );
      if (Object.keys(cleanMeta).length > 0) {
        baseLog += `\n    ${JSON.stringify(cleanMeta, null, 2).replace(/\n/g, '\n    ')}`;
      }
    }

    return baseLog;
  })
);

export const logger = winston.createLogger({
  level: config.nodeEnv === 'development' ? 'debug' : 'info',
  format: logFormat,
  defaultMeta: { service: 'api-autodark' },
  transports: [
    new winston.transports.File({
      filename: path.join(config.directories.logs, 'error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 10
    }),
    new winston.transports.File({
      filename: path.join(config.directories.logs, 'combined.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 10
    }),
    new winston.transports.Console({
      format: consoleFormat,
      level: config.nodeEnv === 'development' ? 'debug' : 'info'
    })
  ]
});
