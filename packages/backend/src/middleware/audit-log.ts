import { Response, NextFunction } from 'express';
import { prisma } from '../database/prisma';
import { AuthRequest } from './authenticate';

export function auditLog(action: string, entity: string) {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    const originalJson = res.json.bind(res);

    res.json = function (body: any) {
      if (req.user) {
        prisma.auditLog.create({
          data: {
            userId: req.user.id,
            action,
            entity,
            entityId: req.params.id || body?.data?.id,
            details: {
              method: req.method,
              path: req.path,
              statusCode: res.statusCode,
            },
            ipAddress: req.ip,
            userAgent: req.headers['user-agent'],
          },
        }).catch(() => {});
      }
      return originalJson(body);
    };

    next();
  };
}
