# 🕯️ Titiksha

> *Read your way back.*

A calming, subscription-based reading sanctuary for ambitious people rebuilding
themselves — through resilience, neuroscience, underdog stories, motivation,
inspiration, and the slow comfort of reading.

Titiksha is built to feel like a quiet library, a rainy café, a handwritten
letter — warm cream paper, candlelit amber, muted-brown ink, gentle forest
accents, soft shadows, paper grain, and slow, breathing motion. The goal is
simple: you should feel *less* stressed after spending time here.

## ✨ Highlights

- **Six recovery paths** — Resilience · Neuroscience · Underdog Stories ·
  Motivation · Inspiration · Reading (18 original, full-length readings).
- **"How are you feeling today?" mood selector** that meets the feeling first,
  then gently points the way.
- **Gentle paywall** — three full reads free, then a warm invitation (never a
  hard wall) to *Become a Member*.
- **Your nook (dashboard)** — blogs read, reading streak, current path, saved
  pieces, and a quietly chosen suggested next read.
- **Reading experience** — serif drop caps, a candlelit reading-progress thread,
  pull-quotes, and unhurried spacing.
- Fully **responsive** and **`prefers-reduced-motion`**-aware.

## 🧱 Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** (warm design tokens defined in `src/app/globals.css`)
- **Fraunces** (serif headings) + **Inter** (body) via `next/font`
- Sample content in local TypeScript data; reader state in `localStorage`

## 🚀 Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (all pages pre-rendered)
```

## 🗺️ Structure

```
src/
  app/                 # routes: / · /blog · /blog/[slug] · /subscribe · /login · /signup · /dashboard
  components/          # ui · layout · home · blog · subscribe · auth · dashboard
  context/AppContext   # reader state: reads, saves, streak, paywall, mock auth & subscription
  data/                # blogs · categories · moods · plans (mock content)
  lib/                 # types · storage helpers · class-name util
```

## 🔌 Where real backend plugs in

This is a front-end prototype. Integration seams are marked with `TODO`
comments in the code:

- **Authentication** — `src/context/AppContext.tsx` (`login` / `signup`),
  `src/components/auth/AuthForm.tsx`. Swap the mock for real auth.
- **Database / persistence** — `src/lib/storage.ts` and the `blogs` data file.
  Replace `localStorage` + static content with a CMS/DB.
- **Payments (Stripe / Razorpay)** — `src/context/AppContext.tsx` (`subscribe`)
  and `src/components/subscribe/PlanCards.tsx`. Route through real checkout and
  set the plan from a verified webhook.

---

*Read slowly. Breathe. You're doing better than you think.*
