import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../database/prisma';
import { authenticate, authorize, AuthRequest } from '../middleware/authenticate';
import { validate } from '../middleware/validate';
import { updateProfileSchema, changePasswordSchema } from '@digital-agency/shared';
import { AppError } from '../middleware/error-handler';

export const userRouter = Router();

userRouter.use(authenticate as any);

userRouter.get('/profile', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const user = await prisma.user.findUnique({
      where: { id: authReq.user!.id },
      select: {
        id: true, email: true, firstName: true, lastName: true, displayName: true,
        avatarUrl: true, phone: true, role: true, isEmailVerified: true,
        mfaEnabled: true, referralCode: true, createdAt: true,
        subscription: {
          select: { tier: true, status: true, currentPeriodEnd: true, planId: true },
        },
      },
    });
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});

userRouter.put('/profile', validate(updateProfileSchema), async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const user = await prisma.user.update({
      where: { id: authReq.user!.id },
      data: {
        ...req.body,
        displayName: req.body.firstName
          ? `${req.body.firstName} ${req.body.lastName || ''}`.trim()
          : undefined,
      },
      select: {
        id: true, email: true, firstName: true, lastName: true, displayName: true,
        avatarUrl: true, phone: true, role: true,
      },
    });
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});

userRouter.put('/password', validate(changePasswordSchema), async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const user = await prisma.user.findUnique({ where: { id: authReq.user!.id } });
    if (!user) throw new AppError(404, 'USER_NOT_FOUND', 'User not found');

    const isValid = await bcrypt.compare(req.body.currentPassword, user.passwordHash);
    if (!isValid) {
      throw new AppError(400, 'WRONG_PASSWORD', 'Current password is incorrect');
    }

    const passwordHash = await bcrypt.hash(req.body.newPassword, 12);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    res.json({ success: true, data: { message: 'Password updated successfully' } });
  } catch (error) {
    next(error);
  }
});

userRouter.get('/products', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      prisma.generatedProduct.findMany({
        where: { userId: authReq.user!.id },
        orderBy: { updatedAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.generatedProduct.count({ where: { userId: authReq.user!.id } }),
    ]);

    res.json({
      success: true,
      data: products,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        timestamp: new Date().toISOString(),
        version: '1.0.0',
      },
    });
  } catch (error) {
    next(error);
  }
});

userRouter.get('/orders', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where: { userId: authReq.user!.id },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.order.count({ where: { userId: authReq.user!.id } }),
    ]);

    res.json({
      success: true,
      data: orders,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        timestamp: new Date().toISOString(),
        version: '1.0.0',
      },
    });
  } catch (error) {
    next(error);
  }
});

userRouter.get('/notifications', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const [notifications, total, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where: { userId: authReq.user!.id },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.notification.count({ where: { userId: authReq.user!.id } }),
      prisma.notification.count({ where: { userId: authReq.user!.id, isRead: false } }),
    ]);

    res.json({
      success: true,
      data: { notifications, unreadCount },
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        timestamp: new Date().toISOString(),
        version: '1.0.0',
      },
    });
  } catch (error) {
    next(error);
  }
});

userRouter.put('/notifications/:id/read', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    await prisma.notification.updateMany({
      where: { id: req.params.id, userId: authReq.user!.id },
      data: { isRead: true, readAt: new Date() },
    });
    res.json({ success: true, data: { message: 'Notification marked as read' } });
  } catch (error) {
    next(error);
  }
});

userRouter.get('/templates', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;
    const generatorKey = req.query.generatorKey as string | undefined;

    const where: any = { userId: authReq.user!.id };
    if (generatorKey) where.generatorKey = generatorKey;

    const [templates, total] = await Promise.all([
      prisma.userTemplate.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.userTemplate.count({ where }),
    ]);

    res.json({
      success: true,
      data: templates,
      meta: {
        page, limit, total,
        totalPages: Math.ceil(total / limit),
        timestamp: new Date().toISOString(),
        version: '1.0.0',
      },
    });
  } catch (error) {
    next(error);
  }
});

userRouter.post('/templates', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const { generatorKey, name, description, style, designState } = req.body;
    if (!generatorKey || !name || !designState) {
      return res.status(400).json({
        success: false,
        error: { code: 'MISSING_PARAMS', message: 'generatorKey, name, and designState are required' },
      });
    }

    const template = await prisma.userTemplate.create({
      data: {
        userId: authReq.user!.id,
        generatorKey,
        name,
        description: description || '',
        style: style || 'modern',
        designState,
        isAiGenerated: true,
      },
    });

    res.status(201).json({ success: true, data: template });
  } catch (error) {
    next(error);
  }
});

userRouter.delete('/templates/:id', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const existing = await prisma.userTemplate.findFirst({
      where: { id: req.params.id, userId: authReq.user!.id },
    });
    if (!existing) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Template not found' },
      });
    }

    await prisma.userTemplate.delete({ where: { id: req.params.id } });
    res.json({ success: true, data: { message: 'Template deleted' } });
  } catch (error) {
    next(error);
  }
});
