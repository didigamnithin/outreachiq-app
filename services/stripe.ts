import { supabase } from './supabase';

export const PLANS = {
  starter: {
    id: 'starter',
    name: 'Starter',
    price: 29,
    priceId: 'price_starter_monthly',
    features: [
      '5 hours of video/month',
      '10 clips per video',
      'Auto captions',
      'TikTok + Reels + Shorts',
      'Email support',
    ],
    limits: {
      hoursPerMonth: 5,
      clipsPerVideo: 10,
    },
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    price: 79,
    priceId: 'price_pro_monthly',
    features: [
      'Unlimited video hours',
      'Unlimited clips',
      'Auto captions + translations',
      'All platforms',
      'Custom branding',
      'Priority support',
      'API access',
    ],
    limits: {
      hoursPerMonth: Infinity,
      clipsPerVideo: Infinity,
    },
  },
  agency: {
    id: 'agency',
    name: 'Agency',
    price: 199,
    priceId: 'price_agency_monthly',
    features: [
      'Everything in Pro',
      '10 team seats',
      'White-label exports',
      'Bulk processing',
      'Dedicated support',
      'Custom integrations',
    ],
    limits: {
      hoursPerMonth: Infinity,
      clipsPerVideo: Infinity,
    },
  },
};

export async function createCheckoutSession(planId: string, userId: string) {
  const { data, error } = await supabase.functions.invoke('create-checkout', {
    body: { planId, userId },
  });

  if (error) throw error;
  return data;
}

export async function getUserSubscription(userId: string) {
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'active')
    .single();

  if (error) return null;
  return data;
}

export async function cancelSubscription(subscriptionId: string) {
  const { data, error } = await supabase.functions.invoke('cancel-subscription', {
    body: { subscriptionId },
  });

  if (error) throw error;
  return data;
}
