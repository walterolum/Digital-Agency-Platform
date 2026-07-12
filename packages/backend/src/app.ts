import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { config } from './config';
import { errorHandler } from './middleware/error-handler';
import { notFoundHandler } from './middleware/not-found';
import { authRouter } from './routes/auth.routes';
import { userRouter } from './routes/user.routes';
import { generatorRouter } from './routes/generator.routes';
import { productRouter } from './routes/product.routes';
import { orderRouter } from './routes/order.routes';
import { subscriptionRouter } from './routes/subscription.routes';
import { paymentRouter } from './routes/payment.routes';
import { aiRouter } from './routes/ai.routes';
import { adminRouter } from './routes/admin.routes';
import { webhookRouter } from './routes/webhook.routes';
import { uploadRouter } from './routes/upload.routes';
import { healthRouter } from './routes/health.routes';
import { templateLibraryRouter } from './routes/template-library.routes';
import { aiV2Router } from './routes/v2/ai.routes';
import { initializeAIModule } from './ai';

export async function createApp() {
  const app = express();

  app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  }));
  app.use(cors({
    origin: config.frontendUrl,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
    exposedHeaders: ['X-RateLimit-Remaining', 'X-RateLimit-Tier', 'X-RateLimit-Reset'],
  }));
  app.use(compression());
  app.use(cookieParser());
  app.use(morgan(config.nodeEnv === 'production' ? 'combined' : 'dev'));

  app.use('/api/webhooks', express.raw({ type: '*/*' }), webhookRouter);

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  const limiter = rateLimit({
    windowMs: config.rateLimitWindowMs,
    max: config.rateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: { code: 'RATE_LIMIT', message: 'Too many requests' } },
  });
  app.use('/api', limiter);

  if (config.features.enableAi) {
    await initializeAIModule();
  }

  app.use('/api/v1/health', healthRouter);
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/users', userRouter);
  app.use('/api/v1/generators', generatorRouter);
  app.use('/api/v1/products', productRouter);
  app.use('/api/v1/orders', orderRouter);
  app.use('/api/v1/subscriptions', subscriptionRouter);
  app.use('/api/v1/payments', paymentRouter);
  app.use('/api/v1/ai', aiRouter);
  app.use('/api/v1/admin', adminRouter);
  app.use('/api/v1/uploads', uploadRouter);

  app.use('/api/v2/templates', templateLibraryRouter);
  app.use('/api/v2/ai', aiV2Router);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
