import dotenv from 'dotenv';
import path from 'path';

// Load .env from monorepo root (two levels up from packages/backend/src/config)
const envPath = path.resolve(__dirname, '..', '..', '..', '..', '.env');
dotenv.config({ path: envPath });
// Also try from cwd as fallback
dotenv.config();

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value && process.env.NODE_ENV === 'production') {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value || '';
}

export const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '4000', 10),
  apiVersion: process.env.API_VERSION || 'v1',
  apiUrl: process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 4000}`,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',

  database: {
    url: requireEnv('DATABASE_URL'),
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    name: process.env.DB_NAME || 'digital_agency',
    user: process.env.DB_USER || 'user',
    password: process.env.DB_PASSWORD || 'password',
  },

  jwt: {
    secret: requireEnv('JWT_SECRET'),
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    issuer: process.env.JWT_ISSUER || 'digital-agency-platform',
  },

  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },

  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY || '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || '',
  },

  ai: {
    openaiKey: process.env.OPENAI_API_KEY || '',
    anthropicKey: process.env.ANTHROPIC_API_KEY || '',
    geminiKey: process.env.GEMINI_API_KEY || '',
    model: process.env.AI_MODEL || 'gpt-4o',
    enabled: process.env.ENABLE_AI === 'true',
    defaultProvider: (process.env.AI_DEFAULT_PROVIDER || 'openai') as 'openai' | 'anthropic' | 'gemini',
    maxRetries: parseInt(process.env.AI_MAX_RETRIES || '2', 10),
    cacheTTL: parseInt(process.env.AI_CACHE_TTL || '300', 10),
    requestTimeout: parseInt(process.env.AI_REQUEST_TIMEOUT || '30000', 10),
    circuitBreakerThreshold: parseInt(process.env.AI_CIRCUIT_BREAKER_THRESHOLD || '5', 10),
    circuitBreakerResetTimeout: parseInt(process.env.AI_CIRCUIT_BREAKER_RESET_TIMEOUT || '30000', 10),
    jobConcurrency: parseInt(process.env.AI_JOB_CONCURRENCY || '5', 10),
  },

  storage: {
    provider: process.env.STORAGE_PROVIDER || 'local',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    region: process.env.AWS_REGION || 'us-east-1',
    bucket: process.env.AWS_BUCKET_NAME || 'digital-agency-assets',
  },

  email: {
    host: process.env.SMTP_HOST || '',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.EMAIL_FROM || 'noreply@digitalagency.com',
  },

  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
  rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),

  features: {
    enableAi: process.env.ENABLE_AI === 'true',
    enablePayments: process.env.ENABLE_PAYMENTS === 'true',
    enableAffiliate: process.env.ENABLE_AFFILIATE === 'true',
    enableMfa: process.env.ENABLE_MFA === 'true',
  },
};
