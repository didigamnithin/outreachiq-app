# OutreachIQ 🚀

> AI cold outreach personalizer. Generate hyper-personalized cold emails and LinkedIn messages in seconds.

## Overview

OutreachIQ uses GPT-4o to write personalized outreach messages that feel human-written. Input your prospect's details and your value proposition — the AI researches the best angle and generates email, LinkedIn, or Twitter DMs with follow-up sequences.

**Target:** Sales teams, founders, recruiters, agencies
**Pricing:** $49/mo Growth · $99/mo Scale · $249/mo Agency
**$100K ARR Path:** 84 Scale subscribers or 34 Agency subscribers

## Features

- 📧 Multi-channel: Email, LinkedIn, Twitter/X
- 🤖 GPT-4o powered personalization
- 📋 Follow-up sequence generation
- 📊 Campaign tracking & reply rates
- 🎯 Tone control (professional / casual / friendly)
- 💳 Stripe billing with usage limits
- 📁 Campaign & prospect management

## Pricing

| Plan | Price | Messages/Month |
|------|-------|---------------|
| Free | $0 | 25 |
| Growth | $49/mo | 500 |
| Scale | $99/mo | 2,000 |
| Agency | $249/mo | Unlimited + team seats |

## Tech Stack

- React Native + Expo (Web + iOS + Android)
- NativeWind (Tailwind)
- Supabase (Auth + DB + Edge Functions)
- OpenAI GPT-4o
- Stripe Subscriptions
- TanStack Query + Zustand

## Setup

```bash
npm install
cp .env.example .env
# Fill in Supabase, OpenAI, Stripe keys
npx expo start
```

Run `database/schema.sql` in Supabase SQL editor.

## Project Structure

```
outreachiq-app/
├── app/
│   ├── tabs/
│   │   ├── index.tsx       # Dashboard
│   │   ├── compose.tsx     # Message composer
│   │   ├── campaigns.tsx   # Campaign list
│   │   └── settings.tsx    # Account/billing
│   ├── auth/               # Login/Signup
│   └── campaign/[id].tsx   # Campaign detail
├── hooks/
│   └── useOutreach.ts      # Campaign & prospect data
├── services/
│   ├── openai.ts           # AI message generation
│   ├── supabase.ts         # Database client
│   └── stripe.ts           # Billing
└── database/
    └── schema.sql
```

## Roadmap

- [ ] v1.0 — Single message composer + clipboard copy
- [ ] v1.1 — Campaign management with prospect lists
- [ ] v1.2 — CSV prospect import
- [ ] v1.3 — LinkedIn URL enrichment integration
- [ ] v2.0 — Direct Gmail/Outlook send integration
- [ ] v2.1 — Team collaboration + shared templates

## Growth Strategy

**Channels:** r/sales, r/entrepreneur, Sales Hacker community, Cold Email newsletter

**SEO keywords:** AI cold email generator, LinkedIn outreach personalization, cold outreach tool, sales email writer
