# WanderAI

An AI-powered travel planner. Tell it where, how long, and what you love — get a complete day-by-day itinerary in seconds, with a live map, a refine chat, and full multi-language support (English, Қазақша, Русский, and 10 more).

Built with **Next.js 14 (App Router)**, **Tailwind**, **TypeScript**, **Leaflet**, and **Groq (Llama 3.3 70B)** — with Gemini/Anthropic as drop-in fallbacks.

## Features

- 🌍 13 languages (Kazakh, Russian, English, Spanish, French, German, Italian, Portuguese, Turkish, Chinese, Japanese, Korean, Arabic)
- 🗺️ Interactive map with day/slot pins (OpenStreetMap + Leaflet)
- 💬 Refine chat that streams itinerary changes back live
- 🔐 Real sign-up / sign-in (scrypt password hashing, HMAC-signed cookies, Upstash Redis or JSON-file store)
- ✨ Animated mesh-gradient hero
- 70+ destinations including all of Central Asia

## AI techniques

WanderAI deliberately combines four complementary AI approaches:

1. **Large Language Model (LLM)** — itineraries and the refine chat are produced by an LLM (Groq `llama-3.3-70b-versatile`, with Gemini/Anthropic fallbacks) over a streaming API. See [`lib/llm.ts`](./lib/llm.ts), [`app/api/generate-itinerary`](./app/api/generate-itinerary), [`app/api/refine-itinerary`](./app/api/refine-itinerary).
2. **Generative AI** — the same model *generates* novel, structured day-by-day plans as JSON and rewrites them on request in the chat panel.
3. **Deep learning** — a multi-layer perceptron (11 → 24 → 6) classifies the trip *style* (Adventure, Culture, Foodie, Relaxation, Nightlife, Family) from the chosen preferences. It is trained offline with backpropagation ([`scripts/train-trip-style.mjs`](./scripts/train-trip-style.mjs)) and runs as pure forward-pass inference on both client and server ([`lib/tripStyleModel.ts`](./lib/tripStyleModel.ts)) — no runtime model download. The prediction is shown to the user **and** fed back into the LLM prompt to bias the itinerary.
4. **Rule-based system** — a deterministic IF-THEN engine ([`lib/rulesEngine.ts`](./lib/rulesEngine.ts)) adds season/packing, pacing, dietary, pet and map-coordinate advisories from the destination, date, duration and preferences.

The deep-learning and rule-based outputs share an **AI insights** panel ([`components/InsightsPanel.tsx`](./components/InsightsPanel.tsx)). Retrain the classifier any time with:

```bash
node scripts/train-trip-style.mjs
```

## Local dev

```bash
npm install
cp .env.example .env.local
# add GROQ_API_KEY to .env.local (free at https://console.groq.com/keys)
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
  InsightsPanel                    deep-learning + rule-based "AI insights"
  AuthProvider, I18nProvider, LanguageSelector
  MovingBackground
lib/
  llm.ts            unified Groq + Gemini + Anthropic streaming
  tripStyleModel.ts trip-style MLP inference (deep learning)
  tripStyleWeights.ts generated weights (see scripts/train-trip-style.mjs)
  rulesEngine.ts    deterministic IF-THEN travel advisories (rule-based)
  auth.ts           scrypt hashing, HMAC sessions, validation
  userStore.ts      pluggable storage (Upstash Redis or JSON file)
  i18n.ts           dictionaries
  partialJson.ts    parses partial JSON during streams
scripts/
  train-trip-style.mjs  offline backprop trainer for the trip-style MLP
```
