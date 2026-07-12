import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../database/prisma';
import { authenticate, AuthRequest } from '../middleware/authenticate';
import { AppError } from '../middleware/error-handler';
import { config } from '../config';

export const paymentRouter = Router();

paymentRouter.use(authenticate as any);

paymentRouter.post('/create-intent', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const { orderId, method } = req.body;

    const order = await prisma.order.findFirst({
      where: { id: orderId, userId: (req.user as any).id },
    });
    if (!order) throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');

    if (method === 'stripe' && config.stripe.secretKey) {
      const stripe = require('stripe')(config.stripe.secretKey);
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(Number(order.total) * 100),
        currency: 'usd',
        metadata: { orderId: order.id, userId: (req.user as any).id },
      });

      await prisma.payment.create({
        data: {
          orderId: order.id,
          amount: order.total,
          currency: 'USD',
          method: 'stripe',
          status: 'pending',
          stripePaymentId: paymentIntent.id,
        },
      });

      return res.json({
        success: true,
        data: { clientSecret: paymentIntent.client_secret, paymentIntentId: paymentIntent.id },
      });
    }

    if (method === 'mobile_money') {
      const payment = await prisma.payment.create({
        data: {
          orderId: order.id,
          amount: order.total,
          currency: 'USD',
          method: 'mobile_money',
          status: 'pending',
          mobileMoneyRef: `MM-${Date.now()}`,
        },
      });

      return res.json({
        success: true,
        data: { paymentId: payment.id, reference: payment.mobileMoneyRef, instructions: 'Pay via Mobile Money' },
      });
    }

    throw new AppError(400, 'INVALID_METHOD', 'Invalid or unsupported payment method');
  } catch (error) {
    next(error);
  }
});

paymentRouter.post('/confirm', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const { paymentIntentId, orderId } = req.body;

    const payment = await prisma.payment.findFirst({
      where: {
        OR: [
          { stripePaymentId: paymentIntentId },
          { orderId },
        ],
      },
    });
    if (!payment) throw new AppError(404, 'PAYMENT_NOT_FOUND', 'Payment not found');

    await prisma.payment.update({
      where: { id: payment.id },
      data: { status: 'successful' },
    });

    await prisma.order.update({
      where: { id: payment.orderId },
      data: { status: 'completed', paymentStatus: 'successful' },
    });

    res.json({ success: true, data: { message: 'Payment confirmed' } });
  } catch (error) {
    next(error);
  }
});

paymentRouter.get('/methods', async (req: Request, res: Response) => {
  res.json({
    success: true,
    data: [
      { id: 'stripe', name: 'Credit/Debit Card', icon: 'credit-card', countries: ['*'] },
      { id: 'mobile_money', name: 'Mobile Money', icon: 'smartphone', countries: ['GH', 'KE', 'TZ', 'UG', 'ZM', 'CM'] },
      { id: 'paypal', name: 'PayPal', icon: 'paypal', countries: ['*'] },
    ],
  });
});

paymentRouter.get('/history', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where: { order: { userId: authReq.user!.id } },
        include: { order: { select: { orderNumber: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.payment.count({ where: { order: { userId: authReq.user!.id } } }),
    ]);

    res.json({
      success: true,
      data: payments,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit), timestamp: new Date().toISOString(), version: '1.0.0' },
    });
  } catch (error) {
    next(error);
  }
});
