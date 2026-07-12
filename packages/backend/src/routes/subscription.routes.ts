import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../database/prisma';
import { authenticate, AuthRequest } from '../middleware/authenticate';
import { AppError } from '../middleware/error-handler';
import { SUBSCRIPTION_PLANS } from '@digital-agency/shared';

export const subscriptionRouter = Router();

subscriptionRouter.get('/plans', async (_req: Request, res: Response) => {
  res.json({ success: true, data: SUBSCRIPTION_PLANS });
});

subscriptionRouter.use(authenticate as any);

subscriptionRouter.get('/current', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const subscription = await prisma.subscription.findUnique({
      where: { userId: authReq.user!.id },
    });
    if (!subscription) throw new AppError(404, 'NO_SUBSCRIPTION', 'No active subscription');
    res.json({ success: true, data: subscription });
  } catch (error) {
    next(error);
  }
});

subscriptionRouter.put('/cancel', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const subscription = await prisma.subscription.findUnique({ where: { userId: authReq.user!.id } });
    if (!subscription) throw new AppError(404, 'NO_SUBSCRIPTION', 'No subscription found');

    await prisma.subscription.update({
      where: { id: subscription.id },
      data: { cancelAtPeriodEnd: true },
    });

    res.json({ success: true, data: { message: 'Subscription will cancel at period end' } });
  } catch (error) {
    next(error);
  }
});

subscriptionRouter.put('/change', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const { planId, billingCycle } = req.body;
    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === planId);
    if (!plan) throw new AppError(400, 'INVALID_PLAN', 'Invalid plan');

    const subscription = await prisma.subscription.upsert({
      where: { userId: authReq.user!.id },
      update: {
        planId: plan.id,
        tier: plan.tier,
        billingCycle: billingCycle || 'monthly',
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
      create: {
        userId: authReq.user!.id,
        planId: plan.id,
        tier: plan.tier,
        billingCycle: billingCycle || 'monthly',
        status: 'active',
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    res.json({ success: true, data: subscription });
  } catch (error) {
    next(error);
  }
});
