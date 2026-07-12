import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../database/prisma';
import { aiLogger } from '../monitoring/logger';

export function aiAuditLog(action: string) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const originalJson = res.json.bind(res);
    const start = Date.now();

    res.json = function (body: unknown) {
      const duration = Date.now() - start;
      const isError = res.statusCode >= 400;
      const logLevel = isError ? 'warn' : 'info';

      aiLogger[logLevel]('AI API audit', {
        action,
        userId: (req as any).user?.id || 'anonymous',
        role: (req as any).user?.role || 'guest',
        method: req.method,
        path: req.originalUrl,
        statusCode: res.statusCode,
        duration,
        contentType: req.headers['content-type'],
      });

      if ((req as any).user?.id) {
        prisma.auditLog.create({
          data: {
            userId: (req as any).user.id,
            action: `ai.${action}`,
            entity: 'ai',
            entityId: (req as any).user.id,
            details: {
              method: req.method,
              path: req.originalUrl,
              statusCode: res.statusCode,
              duration,
              feature: req.params.feature || req.body?.feature,
            },
            ipAddress: req.ip,
            userAgent: req.headers['user-agent'],
          },
        }).catch((err: Error) => aiLogger.error('Audit log write failed', { error: err.message }));
      }

      return originalJson(body);
    } as any;

    next();
  };
}
