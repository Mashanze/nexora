# ⚡ NEXORA — AI Life Operating System

> Build side hustles. Track goals. Make money online. Powered by Claude + GPT-4o.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/nexora)

---

## 🚀 Quick Start (30 minutes to MVP)

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/nexora
cd nexora
npm install
cp .env.local.example .env.local
```

### 2. Set Up Services

#### Clerk (Auth) — free tier works
1. Go to [clerk.com](https://clerk.com) → Create app
2. Copy `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`

#### Supabase (Database) — free tier works
1. Go to [supabase.com](https://supabase.com) → New project
2. Copy URL and anon key
3. Run the schema: `supabase/migrations/001_initial.sql` in SQL editor

#### Anthropic (Claude AI)
1. Go to [console.anthropic.com](https://console.anthropic.com) → API Keys
2. Copy `ANTHROPIC_API_KEY`

#### Stripe (Payments)
1. Go to [stripe.com](https://stripe.com) → Dashboard
2. Create 2 products: Pro ($19/mo) and Elite ($49/mo)
3. Copy price IDs and API keys
4. Set up webhook: `https://yourapp.com/api/stripe/webhook`
   - Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`

### 3. Run Locally

```bash
npm run dev
# Open http://localhost:3000
```

### 4. Deploy to Vercel

```bash
npx vercel --prod
# Add all env vars in Vercel dashboard
# Update Stripe webhook URL to production URL
```

---

## 📁 Architecture

```
nexora/
├── app/                    # Next.js 14 App Router
│   ├── (auth)/             # Clerk auth pages
│   ├── (dashboard)/        # Protected dashboard
│   ├── (marketing)/        # Public landing page
│   └── api/                # API routes
├── components/             # React components
├── lib/                    # Utils, clients, helpers
├── hooks/                  # Custom React hooks
└── types/                  # TypeScript types
```

## 💰 Monetization

| Plan | Price | Key Features |
|------|-------|-------------|
| Free | $0/mo | 3 goals, 5 habits, 10 AI msgs/day |
| Pro | $19/mo | Unlimited everything, all AI tools, sell 1 product |
| Elite | $49/mo | Unlimited AI, GPT-4o + Claude Opus, unlimited products |

**Revenue target at scale:**
- 1,000 Pro users = $19,000 MRR
- 500 Elite users = $24,500 MRR
- Marketplace commission (10%) = variable
- **Total potential: $40k+ MRR with 1,500 users**

## 🤖 AI Stack

| Tool | Model | Purpose |
|------|-------|---------|
| Life Coach | Claude Opus | Emotional coaching, goal clarity |
| Content Writer | Claude Sonnet | Blog, social, email copy |
| Business Strategist | Claude Opus | Plans, validation, GTM |
| Hustle Coach | Claude Sonnet | Income ideas, execution plans |
| General Assistant | Claude Haiku | Fast everyday questions |

## 🗄️ Database

PostgreSQL via Supabase with Row Level Security on all tables.

Core tables: `profiles`, `goals`, `habits`, `habit_logs`, `hustles`, `ai_conversations`, `products`, `orders`, `posts`

## 🔒 Security

- All routes protected by Clerk middleware
- RLS on every Supabase table
- Stripe webhook signature verification
- Service role key never exposed to client
- Input validation on all API routes

---

## 📈 Roadmap

- [ ] Mobile app (React Native / Expo)
- [ ] Team/accountability partner features
- [ ] AI-generated weekly reports
- [ ] OpenAI image generation for products
- [ ] Affiliate program
- [ ] API access for Elite users

---

Built with ⚡ by NEXORA Team
