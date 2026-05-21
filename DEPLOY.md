# Deploying WanderAI for free

Recommended stack:

- **Vercel** (Hobby = free) — hosts Next.js, supports streaming, auto-deploys from GitHub.
- **Upstash Redis** (free) — stores users + email index. Provisioned in 1 click from Vercel's Marketplace.
- **Google AI Studio** (Gemini free tier) — already configured.

Total cost: **$0/month**.

---

## 1. Push your code to GitHub

```powershell
cd C:\Users\daure\OneDrive\Desktop\wander
git init
git add .
git commit -m "Initial WanderAI commit"
```

Create a new empty repo at https://github.com/new (e.g. `wanderai`), then:

```powershell
git remote add origin https://github.com/<your-username>/wanderai.git
git branch -M main
git push -u origin main
```

> `data/`, `.env.local`, and `node_modules/` are already in `.gitignore` — secrets stay local.

---

## 2. Deploy on Vercel

1. Go to https://vercel.com → sign in with GitHub.
2. **Add New… → Project** → pick the `wanderai` repo → **Import**.
3. Framework preset: **Next.js** (auto-detected). Leave defaults.
4. **Do NOT click Deploy yet.** Expand **Environment Variables** and add:

   | Name | Value |
   |---|---|
   | `GEMINI_API_KEY` | your Gemini key (`AIzaSy…`) |
   | `SESSION_SECRET` | a 96-char hex string |

   To generate the session secret, run this in PowerShell:
   ```powershell
   -join ((1..96) | ForEach-Object { '{0:x}' -f (Get-Random -Max 16) })
   ```
   (or use `openssl rand -hex 48` if you have OpenSSL).

5. Click **Deploy**. Wait ~1 min. You'll get a URL like `https://wanderai-yourname.vercel.app`.

At this point the AI itinerary + map + i18n already work. But sign-up doesn't persist yet — fix that next.

---

## 3. Add free Upstash Redis for users

1. In your Vercel project → **Storage** tab → **Create Database**.
2. Pick **Upstash → Redis** (Marketplace). Region: pick the one closest to your users.
3. Plan: **Free**. Click **Continue → Connect**.
4. Vercel auto-injects these env vars into your project:
   - `KV_REST_API_URL`
   - `KV_REST_API_TOKEN`
   - (plus `UPSTASH_REDIS_REST_URL` / `TOKEN`)
5. **Redeploy** the project (Vercel → Deployments → ⋯ on latest → **Redeploy**) so the new env vars take effect.

That's it. Sign-up now persists across deploys and cold starts.

---

## 4. Verify

Open your `*.vercel.app` URL and confirm:

- [ ] Home page renders with moving background
- [ ] Language selector swaps to Қазақша / Русский / etc.
- [ ] Planner form submits and the itinerary streams in
- [ ] Map shows pins with day/slot popups
- [ ] Refine chat in the sidebar updates the itinerary
- [ ] Sign up creates an account, navbar shows your initials, sign out works
- [ ] Sign in with the same account succeeds after a fresh visit

---

## How the storage switches

`lib/userStore.ts` checks at runtime:

- If `UPSTASH_REDIS_REST_URL` (or `KV_REST_API_URL`) is set → use Upstash Redis.
- Otherwise → use `data/users.json` (local dev only).

So **the same code works locally and in production** without any code changes.

`lib/auth.ts` resolves `SESSION_SECRET`:

1. `process.env.SESSION_SECRET` (set this in Vercel)
2. `SESSION_SECRET` from `.env.local` (local dev convenience)
3. Generated and saved to `data/.session-secret` (local fallback)

---

## Free-tier limits (so you know when to upgrade)

| Service | Free tier | When you'd hit it |
|---|---|---|
| Vercel Hobby | 100 GB bandwidth/mo, ~100 GB-hours compute, 60s max per request | Hobby projects rarely hit this |
| Upstash Redis | 10,000 commands/day, 256 MB | ~1500 sign-ups/sign-ins per day |
| Gemini 2.5 Flash | varies by region; on Tier 1 ~$0.0009 per itinerary | Trivial cost per request |

---

## Alternatives (if you don't want Vercel)

- **Netlify** — also supports Next.js + streaming. Same env-var setup. Bring your own Upstash key.
- **Render** — free tier sleeps after 15 min of inactivity; persistent disk is paid only. Works but Vercel is faster for Next.js.
- **Cloudflare Pages** — possible but requires the Edge runtime; this app uses `runtime: 'nodejs'` for crypto/scrypt, so you'd need to swap the hashing. Not recommended without rework.

---

## Troubleshooting

**"Sign up succeeds but user is gone after refresh"**
→ Upstash isn't connected. Check the Storage tab in your Vercel project and redeploy.

**"Function execution timed out"**
→ Increase `maxDuration` in the API route (already set to 60s, the Hobby max).

**"Map pins don't show"**
→ The AI sometimes omits `location.lat/lng`. Regenerate. If it persists, increase the temperature in `lib/llm.ts`.

**"Streaming hangs in the browser"**
→ Some corporate proxies buffer responses. Test in a personal network or use an incognito window.
