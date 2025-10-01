import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { config } from './config/env';
import { logger } from './utils/logger';
import { tunnelService } from './services/tunnelService';
import videoRoutes from './routes/video';
import fs from 'fs';

const app = express();

app.set('trust proxy', 1);

app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

app.use(compression());

// CORS configurável via environment
const allowedOrigins = process.env.CORS_ALLOW_ORIGINS || '*';
const corsOrigins = allowedOrigins === '*' ? true : allowedOrigins.split(',').map(origin => origin.trim());

app.use(cors({
  origin: corsOrigins,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key', 'X-Requested-With', 'CF-Access-Client-Id', 'CF-Access-Client-Secret'],
  credentials: true
}));

app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ extended: true, limit: '100mb' }));

// Cloudflare Access headers middleware (inject Service Token for authenticated requests)
app.use((req, _res, next) => {
  // If Cloudflare Access credentials are configured, add them to outgoing requests
  if (config.cloudflare.accessClientId && config.cloudflare.accessClientSecret) {
    // Store in request context for use in API calls
    (req as any).cloudflareAccess = {
      clientId: config.cloudflare.accessClientId,
      clientSecret: config.cloudflare.accessClientSecret
    };
  }
  next();
});

app.use((req, res, next) => {
  const requestId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  logger.info(`💬 ${req.method} ${req.path} - ${req.ip}`, {
    requestId,
    userAgent: req.get('User-Agent')?.substring(0, 50) + '...',
    contentLength: req.get('Content-Length') || '0'
  });

  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const statusIcon = res.statusCode < 400 ? '✅' : res.statusCode < 500 ? '⚠️' : '❌';
    const status = res.statusCode < 400 ? 'SUCCESS' : res.statusCode < 500 ? 'WARNING' : 'ERROR';

    logger.info(`${statusIcon} ${req.method} ${req.path} - ${res.statusCode} - ${duration}ms`, {
      requestId,
      status,
      duration: `${duration}ms`
    });
  });

  next();
});

if (!fs.existsSync(config.directories.temp)) {
  fs.mkdirSync(config.directories.temp, { recursive: true });
}
if (!fs.existsSync(config.directories.output)) {
  fs.mkdirSync(config.directories.output, { recursive: true });
}
if (!fs.existsSync(config.directories.logs)) {
  fs.mkdirSync(config.directories.logs, { recursive: true });
}

// Serve static files from output directory
app.use('/output', express.static(config.directories.output, {
  maxAge: '24h', // Cache for 24 hours
  setHeaders: (res, filePath) => {
    // Set appropriate headers for video files
    if (filePath.endsWith('.mp4')) {
      res.setHeader('Content-Type', 'video/mp4');
    } else if (filePath.endsWith('.webm')) {
      res.setHeader('Content-Type', 'video/webm');
    } else if (filePath.endsWith('.avi')) {
      res.setHeader('Content-Type', 'video/x-msvideo');
    }

    // Add download headers
    const filename = filePath.split('/').pop() || 'file';
    res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
  }
}));

app.use('/', videoRoutes);

app.get('/', (_req, res) => {
  const tunnelStatus = tunnelService.getTunnelStatus();

  res.json({
    service: 'AutoDark Video Processing API',
    version: '1.0.0',
    status: 'operational',
    timestamp: new Date().toISOString(),
    publicUrl: tunnelStatus.isActive ? tunnelStatus.url : null,
    tunnelStatus: tunnelStatus.isActive ? 'active' : 'inactive',
    description: 'API robusta para processamento de vídeo com FFmpeg',
    endpoints: {
      videoCaption: 'POST /video/caption',
      videoImg2Vid: 'POST /video/img2vid',
      health: 'GET /video/health',
      tunnelStatus: 'GET /tunnel/status',
      cleanup: 'POST /video/cleanup',
      files: 'GET /output/:filename'
    },
    documentation: {
      videoCaption: {
        method: 'POST',
        path: '/video/caption',
        headers: {
          'X-API-Key': 'YOUR_API_KEY',
          'Content-Type': 'application/json'
        },
        body: {
          url_video: 'URL of the video file to add captions to',
          url_srt: 'URL of the SRT subtitle file'
        },
        description: 'Add SRT subtitles to video files with FFmpeg processing'
      },
      videoImg2Vid: {
        method: 'POST',
        path: '/video/img2vid',
        headers: {
          'X-API-Key': 'YOUR_API_KEY',
          'Content-Type': 'application/json'
        },
        body: {
          url_image: 'URL of the image file to convert to video',
          frame_rate: 'Video frame rate (1-60, default: 24)',
          duration: 'Video duration in seconds (0.1-60)'
        },
        description: 'Convert images to videos with smooth zoom effect (Ken Burns)'
      },
      health: {
        method: 'GET',
        path: '/video/health',
        description: 'Check video processing service health and FFmpeg availability'
      },
      cleanup: {
        method: 'POST',
        path: '/video/cleanup',
        headers: {
          'X-API-Key': 'YOUR_API_KEY'
        },
        description: 'Manually trigger cleanup of old output files (24h+)'
      }
    },
    features: [
      'Video caption integration with SRT subtitles',
      'Image to video conversion with zoom effects',
      'Automatic cleanup (temp: immediate, output: 24h)',
      'FFmpeg-based robust processing',
      'Progress tracking and detailed logging',
      'Production-ready error handling'
    ]
  });
});

app.get('/health', (_req, res) => {
  res.json({
    service: 'AutoDark Video Processing API',
    status: 'operational',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Tunnel status endpoint
app.get('/tunnel/status', (_req, res) => {
  const tunnelStatus = tunnelService.getTunnelStatus();

  res.json({
    tunnelActive: tunnelStatus.isActive,
    publicUrl: tunnelStatus.url,
    localUrl: `http://localhost:${config.port}`,
    environment: config.nodeEnv,
    message: tunnelStatus.isActive
      ? 'Tunnel is active and API is publicly accessible'
      : 'Tunnel is not active (only available in development mode)',
    timestamp: new Date().toISOString()
  });
});

app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.originalUrl} not found`,
    availableEndpoints: [
      'POST /video/caption',
      'POST /video/img2vid',
      'POST /video/cleanup',
      'GET /video/health',
      'GET /health',
      'GET /output/:filename',
      'GET /'
    ]
  });
});

app.use((error: any, req: any, res: any, next: any) => {
  const errorId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  logger.error(`💥 Erro interno - ${req.method} ${req.path} - ${req.ip} - ID: ${errorId}`, {
    error: error.message,
    stack: error.stack
  });

  if (res.headersSent) {
    return next(error);
  }

  res.status(500).json({
    error: 'Internal Server Error',
    message: config.nodeEnv === 'development' ? error.message : 'An unexpected error occurred',
    errorId
  });
});

export default app;
