import { useState, useEffect } from 'react';
import { subscriptionApi } from '../../api/client';
import { SUBSCRIPTION_PLANS } from '@digital-agency/shared';
import { CreditCard, Check, Loader2, Sparkles, Star, Building2, Crown } from 'lucide-react';
import toast from 'react-hot-toast';

const tierIcons: Record<string, any> = {
  free: Sparkles,
  starter: Star,
  professional: Crown,
  business: Building2,
  enterprise: Crown,
};

export function SubscriptionPage() {
  const [currentSub, setCurrentSub] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [changing, setChanging] = useState<string | null>(null);

  useEffect(() => {
    subscriptionApi.getCurrent()
      .then((res) => setCurrentSub(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleChange = async (planId: string) => {
    setChanging(planId);
    try {
      await subscriptionApi.change({ planId, billingCycle: 'monthly' });
      toast.success('Plan updated!');
      const res = await subscriptionApi.getCurrent();
      setCurrentSub(res.data.data);
    } catch {
      toast.error('Failed to update plan');
    } finally {
      setChanging(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 size={32} className="animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold font-display">Subscription Plans</h1>
        <p className="text-surface-500 mt-1">Choose the plan that fits your needs</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const Icon = tierIcons[plan.tier] || Sparkles;
          const isCurrent = currentSub?.planId === plan.id;
          return (
            <div
              key={plan.id}
              className={`card p-6 flex flex-col ${isCurrent ? 'ring-2 ring-primary-500 border-primary-500' : ''}`}
            >
              {plan.tier === 'professional' && (
                <div className="badge bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 mb-3 self-start">
                  Most Popular
                </div>
              )}
              <div className="w-12 h-12 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/50 dark:to-primary-800/50 rounded-xl flex items-center justify-center mb-4">
                <Icon size={24} className="text-primary-600 dark:text-primary-400" />
              </div>
              <h3 className="text-lg font-bold">{plan.name}</h3>
              <p className="text-sm text-surface-500 mt-1 mb-4">{plan.description}</p>
              <div className="mb-6">
                <span className="text-3xl font-bold">${plan.monthlyPrice}</span>
                <span className="text-surface-400 text-sm">/month</span>
                {plan.yearlyPrice > 0 && (
                  <p className="text-xs text-surface-400 mt-1">${plan.yearlyPrice}/year (save ${(plan.monthlyPrice * 12 - plan.yearlyPrice).toFixed(2)})</p>
                )}
              </div>
              <ul className="space-y-2 flex-1">
                {plan.features.map((feat) => (
                  <li key={feat.name} className={`flex items-start gap-2 text-sm ${feat.included ? '' : 'text-surface-400 line-through'}`}>
                    <Check size={16} className={`mt-0.5 flex-shrink-0 ${feat.included ? 'text-green-500' : 'opacity-40'}`} />
                    {feat.name}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => handleChange(plan.id)}
                disabled={isCurrent || changing === plan.id}
                className={`mt-6 w-full ${isCurrent ? 'btn-secondary' : 'btn-primary'}`}
              >
                {changing === plan.id ? <Loader2 size={16} className="animate-spin" /> : null}
                {isCurrent ? 'Current Plan' : plan.monthlyPrice === 0 ? 'Get Started' : 'Subscribe'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
