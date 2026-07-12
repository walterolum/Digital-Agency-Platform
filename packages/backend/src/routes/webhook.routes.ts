import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../database/prisma';
import { logger } from '../utils/logger';
import { config } from '../config';

export const webhookRouter = Router();

webhookRouter.post('/stripe', async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'] as string;

  if (!config.stripe.webhookSecret || !config.stripe.secretKey) {
    return res.status(200).json({ received: true });
  }

  try {
    const stripe = require('stripe')(config.stripe.secretKey);
    const event = stripe.webhooks.constructEvent(req.body, sig, config.stripe.webhookSecret);

    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object;
        await prisma.payment.updateMany({
          where: { stripePaymentId: paymentIntent.id },
          data: { status: 'successful' },
        });
        break;
      }
      case 'payment_intent.payment_failed': {
        const failedIntent = event.data.object;
        await prisma.payment.updateMany({
          where: { stripePaymentId: failedIntent.id },
          data: { status: 'failed' },
        });
        break;
      }
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        const existingSub = await prisma.subscription.findFirst({
          where: { stripeSubscriptionId: subscription.id },
        });
        if (existingSub) {
          await prisma.subscription.update({
            where: { id: existingSub.id },
            data: {
              status: subscription.status === 'active' ? 'active' : 'canceled',
              cancelAtPeriodEnd: subscription.cancel_at_period_end || false,
            },
          });
        }
        break;
      }
    }

    res.json({ received: true });
  } catch (err) {
    logger.error('Stripe webhook error:', err);
    res.status(400).send(`Webhook Error`);
  }
});

webhookRouter.post('/mobile-money', async (req: Request, res: Response) => {
  try {
    const { reference, status, transactionId } = req.body;

    if (status === 'completed') {
      await prisma.payment.updateMany({
        where: { mobileMoneyRef: reference },
        data: { status: 'successful' },
      });
    }

    res.json({ received: true });
  } catch (error) {
    logger.error('Mobile Money webhook error:', error);
    res.status(400).json({ error: 'Invalid webhook payload' });
  }
});
