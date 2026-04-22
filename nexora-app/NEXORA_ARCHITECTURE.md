# NEXORA — AI Life Operating System
## Complete System Architecture

---

## 1. PRODUCT OVERVIEW

NEXORA is a monetized AI-powered life OS with 6 core pillars:
- 💰 **Earn** — Make money online (freelance, gigs, digital products)
- 🎯 **Focus** — Goal & habit tracking
- ⚡ **Hustle** — Side hustle builder & tracker
- 🤖 **AI Tools** — Claude + GPT powered productivity tools
- 🌐 **Community** — Forums, accountability groups
- 🛒 **Marketplace** — Sell digital products via Stripe

---

## 2. SYSTEM ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                          │
│   Next.js 14 App Router + React + Tailwind + Framer Motion  │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTPS / WebSocket
┌──────────────────────▼──────────────────────────────────────┐
│                      API LAYER (Next.js)                     │
│  /api/ai  /api/goals  /api/hustle  /api/products  /api/shop │
└───┬──────────┬──────────┬─────────────┬───────────┬─────────┘
    │          │          │             │           │
┌───▼──┐  ┌───▼──┐  ┌────▼───┐  ┌─────▼──┐  ┌────▼────┐
│Clerk │  │Supa  │  │OpenAI  │  │Stripe  │  │Anthropic│
│Auth  │  │base  │  │GPT-4o  │  │Pay     │  │Claude   │
└──────┘  └──────┘  └────────┘  └────────┘  └─────────┘
```

---

## 3. FOLDER STRUCTURE

```
nexora/
├── app/
│   ├── (auth)/
│   │   ├── sign-in/page.tsx
│   │   └── sign-up/page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx              # Sidebar + nav shell
│   │   ├── dashboard/page.tsx      # Main hub
│   │   ├── earn/page.tsx           # Make money module
│   │   ├── goals/page.tsx          # Goal tracker
│   │   ├── habits/page.tsx         # Habit tracker
│   │   ├── hustle/page.tsx         # Side hustle builder
│   │   ├── ai-tools/
│   │   │   ├── page.tsx            # AI tools hub
│   │   │   ├── content/page.tsx    # AI content writer
│   │   │   ├── business/page.tsx   # Business plan AI
│   │   │   └── coach/page.tsx      # Life coach AI
│   │   ├── community/page.tsx      # Community hub
│   │   ├── marketplace/
│   │   │   ├── page.tsx            # Browse products
│   │   │   └── sell/page.tsx       # Sell products
│   │   ├── settings/page.tsx
│   │   └── upgrade/page.tsx        # Pricing / upgrade
│   ├── (marketing)/
│   │   └── page.tsx                # Landing page
│   ├── api/
│   │   ├── ai/
│   │   │   ├── chat/route.ts       # Main AI chat
│   │   │   ├── coach/route.ts      # Life coach
│   │   │   └── hustle/route.ts     # Hustle ideas AI
│   │   ├── goals/
│   │   │   ├── route.ts            # CRUD goals
│   │   │   └── [id]/route.ts
│   │   ├── habits/
│   │   │   ├── route.ts
│   │   │   └── [id]/check-in/route.ts
│   │   ├── products/
│   │   │   ├── route.ts
│   │   │   └── [id]/route.ts
│   │   ├── stripe/
│   │   │   ├── checkout/route.ts
│   │   │   ├── portal/route.ts
│   │   │   └── webhook/route.ts
│   │   └── user/
│   │       └── onboard/route.ts
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                         # shadcn/ui base
│   ├── dashboard/
│   │   ├── Sidebar.tsx
│   │   ├── TopBar.tsx
│   │   ├── StatsCard.tsx
│   │   └── ActivityFeed.tsx
│   ├── goals/
│   │   ├── GoalCard.tsx
│   │   ├── GoalProgress.tsx
│   │   └── CreateGoalModal.tsx
│   ├── habits/
│   │   ├── HabitGrid.tsx
│   │   └── HabitStreak.tsx
│   ├── ai/
│   │   ├── ChatInterface.tsx
│   │   ├── MessageBubble.tsx
│   │   └── ToolSelector.tsx
│   ├── marketplace/
│   │   ├── ProductCard.tsx
│   │   └── UploadProduct.tsx
│   └── shared/
│       ├── PricingCard.tsx
│       └── OnboardingFlow.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts               # Browser client
│   │   ├── server.ts               # Server client
│   │   └── queries.ts              # Reusable queries
│   ├── ai/
│   │   ├── anthropic.ts            # Claude client
│   │   ├── openai.ts               # GPT client
│   │   └── prompts.ts              # System prompts
│   ├── stripe/
│   │   ├── client.ts
│   │   └── plans.ts                # Plan definitions
│   └── utils/
│       ├── cn.ts
│       └── formatters.ts
├── hooks/
│   ├── useGoals.ts
│   ├── useHabits.ts
│   ├── useAI.ts
│   └── useSubscription.ts
├── types/
│   ├── database.ts                 # Supabase generated types
│   ├── ai.ts
│   └── stripe.ts
├── middleware.ts                   # Clerk auth middleware
├── next.config.ts
├── .env.local
└── package.json
```

---

## 4. DATABASE SCHEMA (Supabase / PostgreSQL)

```sql
-- Users (extends Clerk)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_id TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  plan TEXT DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'elite')),
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  onboarded BOOLEAN DEFAULT false,
  xp INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Goals
CREATE TABLE public.goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT CHECK (category IN ('money','health','career','education','personal','relationships')),
  target_value NUMERIC,
  current_value NUMERIC DEFAULT 0,
  unit TEXT,
  deadline DATE,
  status TEXT DEFAULT 'active' CHECK (status IN ('active','completed','paused','abandoned')),
  milestones JSONB DEFAULT '[]',
  ai_suggestions JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Habits
CREATE TABLE public.habits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  icon TEXT DEFAULT '⚡',
  color TEXT DEFAULT '#6366f1',
  frequency TEXT DEFAULT 'daily' CHECK (frequency IN ('daily','weekly','monthly')),
  target_days INTEGER[] DEFAULT '{1,2,3,4,5,6,7}',
  streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  total_completions INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Habit check-ins
CREATE TABLE public.habit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  habit_id UUID REFERENCES habits(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  completed_at DATE NOT NULL DEFAULT CURRENT_DATE,
  note TEXT,
  UNIQUE(habit_id, completed_at)
);

-- Side Hustles
CREATE TABLE public.hustles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  status TEXT DEFAULT 'idea' CHECK (status IN ('idea','planning','active','paused','completed')),
  monthly_revenue NUMERIC DEFAULT 0,
  target_revenue NUMERIC,
  tasks JSONB DEFAULT '[]',
  resources JSONB DEFAULT '[]',
  ai_roadmap JSONB,
  started_at DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI Chat History
CREATE TABLE public.ai_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT,
  tool TEXT DEFAULT 'general' CHECK (tool IN ('general','coach','content','business','hustle')),
  messages JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Digital Products (Marketplace)
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  price NUMERIC NOT NULL,
  file_url TEXT,
  cover_image_url TEXT,
  tags TEXT[],
  sales_count INTEGER DEFAULT 0,
  rating NUMERIC DEFAULT 0,
  is_published BOOLEAN DEFAULT false,
  stripe_price_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Orders
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id UUID REFERENCES profiles(id),
  product_id UUID REFERENCES products(id),
  amount NUMERIC NOT NULL,
  stripe_payment_intent TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','completed','refunded')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Community Posts
CREATE TABLE public.posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT,
  tags TEXT[],
  upvotes INTEGER DEFAULT 0,
  views INTEGER DEFAULT 0,
  is_pinned BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE habit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE hustles ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- RLS Policies (example for goals)
CREATE POLICY "Users can CRUD own goals"
  ON goals FOR ALL
  USING (user_id = (SELECT id FROM profiles WHERE clerk_id = auth.uid()::text));
```

---

## 5. STRIPE PLANS

```
FREE:
- 3 goals
- 5 habits
- 10 AI messages/day
- Browse marketplace

PRO ($19/mo):
- Unlimited goals & habits
- 500 AI messages/day
- All AI tools
- Sell 1 product
- Community access

ELITE ($49/mo):
- Everything in Pro
- Unlimited AI messages
- Sell unlimited products
- Priority AI (GPT-4o + Claude Opus)
- 1-on-1 AI coaching sessions
- Analytics dashboard
```

---

## 6. AI TOOLS ARCHITECTURE

```
NEXORA AI LAYER
├── Life Coach (Claude claude-opus-4-6)     → Emotional, strategic, reflective
├── Content Writer (GPT-4o)    → Blog posts, social copy, emails  
├── Business Plan AI (Claude)  → Hustle validation, roadmaps
├── Hustle Idea Generator      → Niche opportunities based on skills
└── General Assistant          → Everyday questions & tasks

Each tool has:
- Custom system prompt (in /lib/ai/prompts.ts)
- Streaming response via Vercel AI SDK
- Conversation memory (stored in Supabase)
- Context injection (user goals, profile)
```

---

## 7. KEY ENV VARIABLES

```env
# Auth
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# Database
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# AI
OPENAI_API_KEY=
ANTHROPIC_API_KEY=

# Payments
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_PRO_PRICE_ID=
STRIPE_ELITE_PRICE_ID=

# App
NEXT_PUBLIC_APP_URL=https://nexora.app
```

---

## 8. DEPLOYMENT (Vercel)

```
Production:  nexora.app
Staging:     staging.nexora.app

Vercel Config:
- Edge Functions for AI streaming
- ISR for marketplace listings
- Server Actions for form mutations
- Vercel Analytics + Speed Insights
```
