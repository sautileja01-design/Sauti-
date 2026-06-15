'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface SubscriptionData {
  plan: 'free' | 'starter' | 'business';
  subscribedAt: string;
}

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: 'KES 0',
    description: 'Perfect for getting started',
    features: [
      '✅ Manual transactions',
      '✅ Basic dashboard',
      '✅ Inventory tracking',
      '❌ Reports & Export',
      '❌ AI insights',
    ],
  },
  {
    id: 'starter',
    name: 'Starter',
    price: 'KES 299',
    description: 'For growing businesses',
    features: [
      '✅ Manual transactions',
      '✅ Full dashboard',
      '✅ Inventory tracking',
      '✅ Reports & Export',
      '❌ Advanced AI insights',
    ],
    popular: true,
  },
  {
    id: 'business',
    name: 'Business',
    price: 'KES 699',
    description: 'For established enterprises',
    features: [
      '✅ Manual transactions',
      '✅ Full dashboard',
      '✅ Inventory tracking',
      '✅ Reports & Export',
      '✅ Advanced AI insights',
    ],
  },
];

export default function SubscriptionPage() {
  const router = useRouter();
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (!user) {
      router.push('/login');
      return;
    }

    const storedSubscription = localStorage.getItem('subscription');
    if (storedSubscription) {
      setSubscription(JSON.parse(storedSubscription));
    } else {
      setSubscription({ plan: 'free', subscribedAt: new Date().toISOString() });
      localStorage.setItem(
        'subscription',
        JSON.stringify({ plan: 'free', subscribedAt: new Date().toISOString() })
      );
    }
    setLoading(false);
  }, [router]);

  const handleSelectPlan = (planId: string) => {
    const newSubscription: SubscriptionData = {
      plan: planId as 'free' | 'starter' | 'business',
      subscribedAt: new Date().toISOString(),
    };
    setSubscription(newSubscription);
    localStorage.setItem('subscription', JSON.stringify(newSubscription));
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-bold text-gray-800">Subscription Plans</h1>

      <div className="bg-gradient-to-r from-primary to-secondary text-white p-8 rounded-lg shadow-lg">
        <h2 className="text-2xl font-bold mb-2">Choose Your Plan</h2>
        <p>Upgrade anytime to unlock more features for your business growth</p>
      </div>

      {/* Current Plan */}
      {subscription && (
        <div className="bg-blue-50 border-l-4 border-primary p-6 rounded-lg">
          <p className="text-sm font-medium text-gray-600 mb-2">Current Plan</p>
          <p className="text-2xl font-bold text-primary capitalize">{subscription.plan}</p>
          <p className="text-sm text-gray-600 mt-2">
            Active since {new Date(subscription.subscribedAt).toLocaleDateString()}
          </p>
        </div>
      )}

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {PLANS.map((plan) => {
          const isCurrentPlan = subscription?.plan === plan.id;
          return (
            <div
              key={plan.id}
              className={`rounded-lg shadow-lg overflow-hidden transition-transform transform ${
                plan.popular ? 'md:scale-105 border-2 border-primary' : 'border border-gray-200'
              } ${
                isCurrentPlan ? 'ring-4 ring-secondary' : ''
              }`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="bg-primary text-white text-center py-2 font-bold">⭐ Most Popular</div>
              )}

              <div className={`p-8 ${
                plan.popular ? 'bg-gradient-to-b from-blue-50 to-white' : 'bg-white'
              }`}>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">{plan.name}</h3>
                <p className="text-gray-600 text-sm mb-6">{plan.description}</p>

                <div className="mb-8">
                  <p className="text-4xl font-bold text-primary mb-2">{plan.price}</p>
                  <p className="text-sm text-gray-600">Per month</p>
                </div>

                {isCurrentPlan ? (
                  <button
                    disabled
                    className="w-full py-3 bg-gray-400 text-white font-bold rounded-lg cursor-not-allowed mb-8"
                  >
                    ✓ Current Plan
                  </button>
                ) : (
                  <button
                    onClick={() => handleSelectPlan(plan.id)}
                    className={`w-full py-3 font-bold rounded-lg transition-colors mb-8 ${
                      plan.popular
                        ? 'bg-primary text-white hover:bg-blue-700'
                        : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                    }`}
                  >
                    Upgrade to {plan.name}
                  </button>
                )}

                <div className="space-y-3">
                  {plan.features.map((feature, idx) => (
                    <p key={idx} className="text-sm text-gray-700">
                      {feature}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* FAQ */}
      <div className="bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Frequently Asked Questions</h2>
        <div className="space-y-6">
          <div>
            <h3 className="font-bold text-gray-800 mb-2">Can I change my plan?</h3>
            <p className="text-gray-600">
              Yes! You can upgrade or downgrade your plan anytime. Changes take effect immediately.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-gray-800 mb-2">Do you offer refunds?</h3>
            <p className="text-gray-600">
              Contact our support team for refund requests. We want you to be satisfied!
            </p>
          </div>
          <div>
            <h3 className="font-bold text-gray-800 mb-2">What payment methods do you accept?</h3>
            <p className="text-gray-600">
              We accept M-Pesa, bank transfers, and other digital payment methods popular in East Africa.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-gray-800 mb-2">Is there a trial period?</h3>
            <p className="text-gray-600">
              Start with our Free plan to explore all features. No credit card required!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
