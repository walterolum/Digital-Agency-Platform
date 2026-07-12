export enum PlanTier {
  FREE = 'free',
  STARTER = 'starter',
  PROFESSIONAL = 'professional',
  BUSINESS = 'business',
  ENTERPRISE = 'enterprise',
}

export enum BillingCycle {
  MONTHLY = 'monthly',
  YEARLY = 'yearly',
  LIFETIME = 'lifetime',
}

export interface ISubscriptionPlan {
  id: string;
  name: string;
  tier: PlanTier;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  currency: string;
  features: IPlanFeature[];
  limits: IPlanLimits;
  isActive: boolean;
}

export interface IPlanFeature {
  name: string;
  included: boolean;
  limit?: number;
}

export interface IPlanLimits {
  maxGenerators: number;
  maxExportsPerMonth: number;
  maxStorageMB: number;
  maxTeamMembers: number;
  maxProjects: number;
  aiCredits: number;
  allowCustomBranding: boolean;
  allowPrioritySupport: boolean;
  allowApiAccess: boolean;
}

export interface ISubscription {
  id: string;
  userId: string;
  planId: string;
  tier: PlanTier;
  billingCycle: BillingCycle;
  status: 'active' | 'canceled' | 'past_due' | 'expired' | 'trialing';
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  stripeSubscriptionId?: string;
  trialEndsAt?: Date;
  startedAt: Date;
  canceledAt?: Date;
}
