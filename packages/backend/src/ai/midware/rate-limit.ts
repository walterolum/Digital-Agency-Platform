import { Request, Response, NextFunction } from 'express';
import { config } from '../../config';

interface TierConfig {
  windowMs: number;
  max: number;
  description: string;
}

const TIERS: Record<string, TierConfig> = {
  free: { windowMs: 60000, max: 5, description: '5 requests per minute' },
  starter: { windowMs: 60000, max: 20, description: '20 requests per minute' },
  professional: { windowMs: 60000, max: 60, description: '60 requests per minute' },
  business: { windowMs: 60000, max: 120, description: '120 requests per minute' },
  enterprise: { windowMs: 60000, max: 300, description: '300 requests per minute' },
};

const store = new Map<string, { count: number; resetAt: number; tier: string }>();

function getTierForRole(role?: string): string {
  const roleTierMap: Record<string, string> = {
    customer: 'free',
    freelancer: 'starter',
    designer: 'professional',
    sales_agent: 'professional',
    team_manager: 'business',
    organization: 'business',
    admin: 'enterprise',
    super_admin: 'enterprise',
  };
  return roleTierMap[role || 'customer'] || 'free';
}

export function aiRateLimit(req: Request, res: Response, next: NextFunction): void {
  const tier = getTierForRole((req as any).user?.role);
  const config = TIERS[tier] || TIERS.free;
  const key = `${(req as any).user?.id || req.ip}:${tier}`;

  const now = Date.now();
  let entry = store.get(key);

  if (!entry || now > entry.resetAt) {
    entry = { count: 0, resetAt: now + config.windowMs, tier };
    store.set(key, entry);
  }

  entry.count++;

  res.setHeader('X-RateLimit-Limit', config.max);
  res.setHeader('X-RateLimit-Remaining', Math.max(0, config.max - entry.count));
  res.setHeader('X-RateLimit-Reset', Math.ceil(entry.resetAt / 1000));
  res.setHeader('X-RateLimit-Tier', tier);

  if (entry.count > config.max) {
    res.status(429).json({
      success: false,
      error: {
        code: 'AI_RATE_LIMIT',
        message: `Rate limit exceeded for ${tier} tier (${config.description})`,
        details: { tier, limit: config.max, windowMs: config.windowMs, retryAfter: Math.ceil((entry.resetAt - now) / 1000) },
      },
    });
    return;
  }

  next();
}

export function getRateLimitTiers(): Record<string, TierConfig> {
  return TIERS;
}

setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store) {
    if (now > entry.resetAt) store.delete(key);
  }
}, 60000);
