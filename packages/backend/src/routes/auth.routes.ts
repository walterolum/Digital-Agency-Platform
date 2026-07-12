import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { prisma } from '../database/prisma';
import { generateAccessToken, createRefreshToken, verifyRefreshToken, revokeRefreshToken } from '../utils/jwt';
import { validate } from '../middleware/validate';
import { authenticate, AuthRequest } from '../middleware/authenticate';
import { registerSchema, loginSchema } from '@digital-agency/shared';
import { AppError } from '../middleware/error-handler';
import { config } from '../config';
import { generateReferralCode } from '@digital-agency/shared';

export const authRouter = Router();

authRouter.post('/register', validate(registerSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password, firstName, lastName, referralCode } = req.body;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError(409, 'EMAIL_EXISTS', 'An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const code = generateReferralCode();

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName,
        lastName,
        displayName: `${firstName} ${lastName}`,
        referralCode: code,
        referredBy: referralCode || undefined,
        subscription: {
          create: {
            planId: 'free',
            tier: 'free',
            billingCycle: 'monthly',
            status: 'active',
            currentPeriodStart: new Date(),
            currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          },
        },
      },
    });

    const accessToken = generateAccessToken({ id: user.id, email: user.email, role: user.role });
    const refreshToken = await createRefreshToken(user.id);

    res.status(201).json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          displayName: user.displayName,
          role: user.role,
        },
        tokens: {
          accessToken,
          refreshToken,
          expiresIn: 900,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

authRouter.post('/login', validate(loginSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
    }

    if (user.status !== 'active' && user.status !== 'pending_verification') {
      throw new AppError(403, 'ACCOUNT_INACTIVE', `Account is ${user.status}`);
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const accessToken = generateAccessToken({
      id: user.id,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId || undefined,
    });
    const refreshToken = await createRefreshToken(user.id);

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          displayName: user.displayName,
          avatarUrl: user.avatarUrl,
          role: user.role,
        },
        tokens: {
          accessToken,
          refreshToken,
          expiresIn: 900,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

authRouter.post('/refresh', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      throw new AppError(400, 'MISSING_TOKEN', 'Refresh token is required');
    }

    const payload = await verifyRefreshToken(refreshToken);
    if (!payload) {
      throw new AppError(401, 'INVALID_TOKEN', 'Invalid or expired refresh token');
    }

    await revokeRefreshToken(refreshToken);

    const accessToken = generateAccessToken(payload);
    const newRefreshToken = await createRefreshToken(payload.id);

    res.json({
      success: true,
      data: {
        accessToken,
        refreshToken: newRefreshToken,
        expiresIn: 900,
      },
    });
  } catch (error) {
    next(error);
  }
});

authRouter.post('/logout', authenticate as any, async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      await revokeRefreshToken(refreshToken);
    }
    res.json({ success: true, data: { message: 'Logged out successfully' } });
  } catch (error) {
    next(error);
  }
});

authRouter.get('/me', authenticate as any, async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const user = await prisma.user.findUnique({
      where: { id: authReq.user!.id },
      select: {
        id: true, email: true, firstName: true, lastName: true, displayName: true,
        avatarUrl: true, phone: true, role: true, status: true,
        isEmailVerified: true, isPhoneVerified: true, mfaEnabled: true,
        organizationId: true, referralCode: true, createdAt: true,
        subscription: {
          select: { tier: true, status: true, currentPeriodEnd: true },
        },
      },
    });

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});
