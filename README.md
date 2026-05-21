# WanderAI

An AI-powered travel planner. Tell it where, how long, and what you love — get a complete day-by-day itinerary in seconds, with a live map, a refine chat, and full multi-language support (English, Қазақша, Русский, and 10 more).

Built with **Next.js 14 (App Router)**, **Tailwind**, **TypeScript**, **Leaflet**, **Gemini 2.5 Flash**.

## Features

- 🌍 13 languages (Kazakh, Russian, English, Spanish, French, German, Italian, Portuguese, Turkish, Chinese, Japanese, Korean, Arabic)
- 🗺️ Interactive map with day/slot pins (OpenStreetMap + Leaflet)
- 💬 Refine chat that streams itinerary changes back live
- 🔐 Real sign-up / sign-in (scrypt password hashing, HMAC-signed cookies, Upstash Redis or JSON-file store)
- ✨ Animated mesh-gradient hero
- 70+ destinations including all of Central Asia

## Local dev

```bash
npm install
cp .env.example .env.local
# add GEMINI_API_KEY to .env.local (https://aistudio.google.com/app/apikey)
npm run dev
```

Visit http://localhost:3000.

## Deploying

See [DEPLOY.md](./DEPLOY.md) for a step-by-step free deployment to Vercel + Upstash Redis.

## Project layout

```
app/
  page.tsx, HomeClient.tsx         home with hero, examples, reviews, CTA
  trip/page.tsx, TripClient.tsx    itinerary + map + chat
  sign-up/, sign-in/               auth pages
  api/
    auth/{sign-up,sign-in,sign-out,me}/route.ts
    generate-itinerary/route.ts   streaming Gemini call
    refine-itinerary/route.ts     streaming Gemini refinement
components/
  Navbar, Footer, PlannerForm
  ItineraryView, ChatPanel, TripMap, LoadingItinerary
  AuthProvider, I18nProvider, LanguageSelector
  MovingBackground
lib/
  llm.ts            unified Gemini + Anthropic streaming
  auth.ts           scrypt hashing, HMAC sessions, validation
  userStore.ts      pluggable storage (Upstash Redis or JSON file)
  i18n.ts           dictionaries
  partialJson.ts    parses partial JSON during streams
```
