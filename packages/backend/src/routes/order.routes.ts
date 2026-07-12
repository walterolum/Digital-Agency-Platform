import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../database/prisma';
import { authenticate, AuthRequest } from '../middleware/authenticate';
import { AppError } from '../middleware/error-handler';
import { generateOrderNumber } from '@digital-agency/shared';

export const orderRouter = Router();

orderRouter.use(authenticate as any);

orderRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where: { userId: (req.user as any).id },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.order.count({ where: { userId: (req.user as any).id } }),
    ]);

    res.json({
      success: true,
      data: orders,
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

orderRouter.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const order = await prisma.order.findFirst({
      where: { id: req.params.id, userId: authReq.user!.id },
    });
    if (!order) throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');
    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
});

orderRouter.post('/', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const { items, billingAddress, couponCode } = req.body;

    let discount = 0;
    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({ where: { code: couponCode } });
      if (coupon && coupon.isActive && coupon.expiresAt > new Date() && (!coupon.maxUses || coupon.usedCount < coupon.maxUses)) {
        discount = coupon.type === 'percentage'
          ? items.reduce((s: number, i: any) => s + i.unitPrice * i.quantity, 0) * (Number(coupon.value) / 100)
          : Number(coupon.value);
        await prisma.coupon.update({ where: { id: coupon.id }, data: { usedCount: { increment: 1 } } });
      }
    }

    const subtotal = items.reduce((s: number, i: any) => s + i.unitPrice * i.quantity, 0);
    const total = Math.max(0, subtotal - discount);

    const order = await prisma.order.create({
      data: {
        userId: authReq.user!.id,
        orderNumber: generateOrderNumber(),
        items,
        subtotal,
        discount,
        tax: 0,
        total,
        currency: 'USD',
        billingAddress: billingAddress || undefined,
        couponCode: couponCode || undefined,
      },
    });

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
});
