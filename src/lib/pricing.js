/**
 * Pricing configuration for Tavu AI
 * Centralized pricing information to ensure consistency across the application
 */

export const PRICING_PLANS = {
  FREE: {
    id: 'free',
    name: 'Free Plan',
    price: 0,
    currency: 'USD',
    period: 'month',
    tagline: 'Speak Your Language. Understand the World. For Free.',
    description: 'All features open during our MVP phase',
    subtitle: 'Thank you for helping us refine the product',
    
    features: [
      {
        icon: 'Zap',
        title: 'Real-Time Translation',
        description: 'Lightning-fast, AI-powered translation that feels instant, preserving the context and intent of your conversation.'
      },
      {
        icon: 'Globe',
        title: 'All 14 Languages Supported',
        description: 'Communicate in any of our supported languages. We don\'t limit your ability to connect with the world.'
      },
      {
        icon: 'MessageCircle',
        title: 'Live Chat',
        description: 'Have seamless one-on-one conversations with anyone, anywhere.'
      },
      {
        icon: 'Shield',
        title: 'Secure & Private',
        description: 'Your conversations are always protected with enterprise-grade security.'
      }
    ],
    
    limitations: [
      {
        type: 'message_limit',
        description: 'Send up to 50 translated messages per day'
      },
      {
        type: 'message_length',
        description: 'Messages are capped at 150 characters for translation'
      },
      {
        type: 'guest_chat',
        description: 'Host up to 5 temporary Guest Chat sessions per month. Guest chat history is cleared at the end of each month.'
      }
    ],
    
    cta: {
      text: 'Start Free Today',
      href: '/auth',
      note: 'Sign up in seconds with no credit card required and begin your first conversation today.'
    }
  },
  
  PRO: {
    id: 'pro',
    name: 'Pro Plan',
    price: 20,
    currency: 'USD',
    period: 'month',
    tagline: 'Advanced features for growing businesses and teams',
    description: 'Everything in Free, plus advanced collaboration tools and priority support.',
    status: 'coming_soon',
    
    features: [
      {
        title: 'Everything in Free, plus:',
        included: true
      },
      {
        title: 'Unlimited translated messages',
        included: true
      },
      {
        title: 'Unlimited message length',
        included: true
      },
      {
        title: 'Unlimited Guest Chat sessions',
        included: true
      },
      {
        title: 'Team collaboration tools',
        included: true
      },
      {
        title: 'Priority email support',
        included: true
      }
    ]
  },
  
  BUSINESS: {
    id: 'business',
    name: 'Business Plan',
    price: 'Custom',
    currency: 'USD',
    period: 'month',
    tagline: 'Enterprise-grade features for large organizations',
    description: 'All features in Pro, plus dedicated support and custom integrations.',
    status: 'coming_soon',
    
    features: [
      {
        title: 'All features in Pro',
        included: true
      },
      {
        title: 'Dedicated account manager',
        included: true
      },
      {
        title: 'Single Sign-On (SSO)',
        included: true
      },
      {
        title: 'Custom integrations',
        included: true
      },
      {
        title: '24/7 premium support',
        included: true
      }
    ]
  }
};

export const SUPPORTED_LANGUAGES = [
  'English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 
  'Russian', 'Chinese', 'Japanese', 'Korean', 'Arabic', 'Hindi', 
  'Dutch', 'Swedish'
];

export const FREE_PLAN_LIMITS = {
  DAILY_MESSAGES: 50,
  MESSAGE_LENGTH: 150,
  MONTHLY_GUEST_CHATS: 5
};

export const getPlanById = (planId) => {
  return Object.values(PRICING_PLANS).find(plan => plan.id === planId);
};

export const getFreePlan = () => PRICING_PLANS.FREE;
export const getProPlan = () => PRICING_PLANS.PRO;
export const getBusinessPlan = () => PRICING_PLANS.BUSINESS;
