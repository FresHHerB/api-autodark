import * as Joi from 'joi';
import * as dotenv from 'dotenv';

dotenv.config();

const envSchema = Joi.object({
  // Server Configuration
  PORT: Joi.number().default(3000),
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),

  // API Key (Required)
  X_API_KEY: Joi.string().required(),

  // Directories
  TEMP_DIR: Joi.string().default('./temp'),
  OUTPUT_DIR: Joi.string().default('./output'),
  LOGS_DIR: Joi.string().default('./logs'),

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: Joi.number().default(900000),
  RATE_LIMIT_MAX_REQUESTS: Joi.number().default(10),

  // CORS Configuration
  CORS_ALLOW_ORIGINS: Joi.string().default('*'),

  // Logging
  LOG_LEVEL: Joi.string().valid('error', 'warn', 'info', 'debug').default('info'),

  // Cleanup
  AUTO_CLEANUP_TEMP_FILES: Joi.boolean().default(true),
  TEMP_FILE_MAX_AGE_HOURS: Joi.number().default(24),

  // Cloudflare Tunnel
  CLOUDFLARE_TUNNEL_TOKEN: Joi.string().allow('').optional(),

  // Cloudflare Access (Service Token for API authentication)
  CF_ACCESS_CLIENT_ID: Joi.string().optional(),
  CF_ACCESS_CLIENT_SECRET: Joi.string().optional()
}).unknown();

const { error, value: envVars } = envSchema.validate(process.env);

if (error) {
  throw new Error(`Config validation error: ${error.message}`);
}

export const config = {
  // Server Configuration
  port: envVars.PORT,
  nodeEnv: envVars.NODE_ENV,
  apiKey: envVars.X_API_KEY,

  // Directories
  directories: {
    temp: envVars.TEMP_DIR,
    output: envVars.OUTPUT_DIR,
    logs: envVars.LOGS_DIR
  },

  // Rate Limiting
  rateLimit: {
    windowMs: envVars.RATE_LIMIT_WINDOW_MS,
    maxRequests: envVars.RATE_LIMIT_MAX_REQUESTS
  },

  // CORS Configuration
  cors: {
    allowOrigins: envVars.CORS_ALLOW_ORIGINS
  },

  // Logging Configuration
  logging: {
    level: envVars.LOG_LEVEL
  },

  // Cleanup Configuration
  cleanup: {
    autoCleanupTempFiles: envVars.AUTO_CLEANUP_TEMP_FILES,
    tempFileMaxAgeHours: envVars.TEMP_FILE_MAX_AGE_HOURS
  },

  // Cloudflare Tunnel Configuration
  cloudflare: {
    tunnelToken: envVars.CLOUDFLARE_TUNNEL_TOKEN,
    accessClientId: envVars.CF_ACCESS_CLIENT_ID,
    accessClientSecret: envVars.CF_ACCESS_CLIENT_SECRET
  }
} as const;
