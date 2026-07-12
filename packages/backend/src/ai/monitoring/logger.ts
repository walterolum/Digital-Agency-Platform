import winston from 'winston';
import path from 'path';

const logDir = path.resolve(__dirname, '..', '..', '..', 'logs');
const isProduction = process.env.NODE_ENV === 'production';

export const aiLogger = winston.createLogger({
  level: isProduction ? 'info' : 'debug',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
    winston.format.errors({ stack: true }),
    isProduction ? winston.format.json() : winston.format.printf(({ timestamp, level, message, ...meta }) => {
      const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
      return `${timestamp} [AI] ${level.toUpperCase()}: ${message}${metaStr}`;
    })
  ),
  defaultMeta: { service: 'ai-module' },
  transports: [
    new winston.transports.Console(),
    ...(isProduction ? [
      new winston.transports.File({ filename: path.join(logDir, 'ai-error.log'), level: 'error', maxsize: 10485760, maxFiles: 10 }),
      new winston.transports.File({ filename: path.join(logDir, 'ai-combined.log'), maxsize: 10485760, maxFiles: 10 }),
    ] : []),
  ],
});
