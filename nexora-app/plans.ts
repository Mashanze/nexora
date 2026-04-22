// lib/stripe/plans.ts

export type Plan = 'free' | 'pro' | 'elite';

export interface PlanConfig {
  name: string;
  price: number;
  priceId: string | null;
  features: string[];
  limits: {
    goals: number;       // -1 = unlimited
    habits: number;
    aiMessages: number;  // per day
    products: number;    // -1 = unlimited
    aiModels: string[];
  };
}

export const PLANS: Record<Plan, PlanConfig> = {
  free: {
    name: 'Free',
    price: 0,
    priceId: null,
    features: [
      '3 active goals',
      '5 habits',
      '10 AI messages/day',
      'Browse marketplace',
    ],
    limits: {
      goals: 3,
      habits: 5,
      aiMessages: 10,
      products: 0,
      aiModels: ['claude-haiku-4-5'],
    },
  },
  pro: {
    name: 'Pro',
    price: 19,
    priceId: process.env.STRIPE_PRO_PRICE_ID ?? '',
    features: [
      'Unlimited goals & habits',
      '500 AI messages/day',
      'All 6 AI tools',
      'Sell 1 digital product',
      'Community access',
      'Side hustle builder',
    ],
    limits: {
      goals: -1,
      habits: -1,
      aiMessages: 500,
      products: 1,
      aiModels: ['claude-opus-4-6', 'claude-haiku-4-5'],
    },
  },
  elite: {
    name: 'Elite',
    price: 49,
    priceId: process.env.STRIPE_ELITE_PRICE_ID ?? '',
    features: [
      'Everything in Pro',
      'Unlimited AI messages',
      'Sell unlimited products',
      'GPT-4o + Claude Opus',
      'AI coaching sessions',
      'Analytics dashboard',
      'Priority support',
    ],
    limits: {
      goals: -1,
      habits: -1,
      aiMessages: -1,
      products: -1,
      aiModels: ['claude-opus-4-6', 'gpt-4o', 'claude-haiku-4-5'],
    },
  },
};

export function canUserDoAction(
  plan: Plan,
  action: 'addGoal' | 'addHabit' | 'sendAIMessage' | 'listProduct',
  currentCount: number
): { allowed: boolean; reason?: string } {
  const config = PLANS[plan];

  switch (action) {
    case 'addGoal': {
      const limit = config.limits.goals;
      if (limit === -1 || currentCount < limit) return { allowed: true };
      return { allowed: false, reason: `Free plan allows only ${limit} goals. Upgrade to Pro for unlimited goals.` };
    }
    case 'addHabit': {
      const limit = config.limits.habits;
      if (limit === -1 || currentCount < limit) return { allowed: true };
      return { allowed: false, reason: `Free plan allows only ${limit} habits. Upgrade to Pro for unlimited habits.` };
    }
    case 'sendAIMessage': {
      const limit = config.limits.aiMessages;
      if (limit === -1 || currentCount < limit) return { allowed: true };
      return { allowed: false, reason: `You've reached your daily AI message limit (${limit}/day). Upgrade for more.` };
    }
    case 'listProduct': {
      const limit = config.limits.products;
      if (limit === -1 || currentCount < limit) return { allowed: true };
      if (limit === 0) return { allowed: false, reason: 'Upgrade to Pro to sell digital products.' };
      return { allowed: false, reason: `Pro plan allows ${limit} product listing. Upgrade to Elite for unlimited.` };
    }
  }
}
