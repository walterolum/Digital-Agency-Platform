import { Request, Response, NextFunction } from 'express';
import { aiLogger } from '../monitoring/logger';

const FEATURE_ACCESS: Record<string, string[]> = {
  'template-generation': ['customer', 'freelancer', 'designer', 'sales_agent', 'team_manager', 'organization', 'admin', 'super_admin'],
  'content-generation': ['freelancer', 'designer', 'sales_agent', 'team_manager', 'organization', 'admin', 'super_admin'],
  'chat': ['customer', 'freelancer', 'designer', 'sales_agent', 'team_manager', 'organization', 'admin', 'super_admin'],
  'design-assistance': ['freelancer', 'designer', 'sales_agent', 'team_manager', 'organization', 'admin', 'super_admin'],
  'content-improvement': ['professional', 'business', 'enterprise', 'admin', 'super_admin'],
  'brand-suggestions': ['professional', 'business', 'enterprise', 'admin', 'super_admin'],
};

export function requireAIFeature(feature: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const userRole = (req as any).user?.role || 'customer';
    const allowedRoles = FEATURE_ACCESS[feature];

    if (!allowedRoles) {
      aiLogger.warn('Unknown AI feature requested', { feature, userRole });
      res.status(400).json({
        success: false,
        error: { code: 'UNKNOWN_FEATURE', message: `Unknown AI feature: ${feature}` },
      });
      return;
    }

    if (!allowedRoles.includes(userRole) && userRole !== 'super_admin') {
      aiLogger.warn('AI feature denied by RBAC', { feature, userRole });
      res.status(403).json({
        success: false,
        error: {
          code: 'AI_FEATURE_FORBIDDEN',
          message: `Your role (${userRole}) does not have access to ${feature}`,
          details: { feature, requiredTier: 'professional', currentRole: userRole },
        },
      });
      return;
    }

    next();
  };
}

export function requireAICredits(req: Request, res: Response, next: NextFunction): void {
  const userRole = (req as any).user?.role || 'customer';
  if (['admin', 'super_admin'].includes(userRole)) return next();

  next();
}
