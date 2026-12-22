# SARDOR.AI — personal brand site

Premium one-page site for Sardor, an IT developer (AI, websites, mobile apps, Telegram bots, automation).
Main audience: entrepreneurs in Uzbekistan coming from Instagram. Languages: **UZ** (default, `/`), **RU** (`/ru`), **EN** (`/en`).

**Stack:** Next.js 16 (App Router, TypeScript) · Tailwind CSS 4 · Framer Motion · React Three Fiber (lazy, capable devices only) ·
Lucide · Zod · Vercel Functions · Telegram Bot API · Gemini API · Supabase (optional).

> This folder is the redesign of the current site in `../landing` (deployed as `ai-studio-landing`).
> The old site and its production deployment are untouched. See **Going live** below.

## Run locally

```bash
cd sardor-ai
npm install
cp .env.example .env.local   # fill in what you have; everything is optional
npm run dev                  # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run typecheck` | TypeScript |
| `npm run lint` | ESLint (next/core-web-vitals + TypeScript) |
| `npm run build` | production build |
| `npm run check` | all three |
| `npm run images` | re-generate photos and `public/og.jpg` from originals in `scripts/` (see the script) |

## Where to edit things

| What | File |
|---|---|
| Contacts (phone, Telegram, Instagram), analytics IDs | `config/site.ts` (or env variables) |
| Calculator prices, features, timelines | `config/pricing.ts` — **the numbers are placeholders, set your own** |
| Portfolio: links, covers, stack, status | `config/projects.ts` |
| All texts (UZ / RU / EN) | `lib/i18n/uz.ts`, `ru.ts`, `en.ts` (same structure; TypeScript checks it) |
| AI consultant behaviour | `lib/ai/prompt.ts` |
| Colours, fonts, buttons | `app/globals.css` (`@theme`) |

### Portfolio rules
- `url` is set only where a real public link exists (now: Delivery Bot → `t.me/Navzadostavkabot`). Others show “No public link yet”.
- Without real screenshots, cards show abstract UI mock-ups that are **always labelled “Demo visualization”**.
  To add real screenshots, put images in `public/images/` and set `cover`; extend `Screen` in `components/sections/Work.tsx` for more.
- Stacks are taken from the project repositories (Yukzor, Saudiyaga.uz, CLOPOSBOT, Umra). AI Video Monitoring has no stack listed yet.
- No reviews, statistics or results are shown — add them only when they are real.

## Structure

```
app/[lang]/layout.tsx, page.tsx   root layout per language (html lang, metadata, OG, hreflang, JSON-LD)
app/api/lead/route.ts             leads → Telegram (+ Supabase); validation, honeypot, rate limit, CORS for the Umra form
app/api/chat/route.ts             AI consultant → Gemini; limits, validation, lead extraction
app/sitemap.ts, robots.ts         SEO (indexed only in production with NEXT_PUBLIC_SITE_URL set)
proxy.ts                          "/" → Uzbek; remembers the chosen language (cookie "lang")
components/sections/*             Hero, Services (bento), Work (portfolio + dialog), Consultant, Calculator,
                                  About, Process, Tech, Faq, Contact
components/three/*                Particles (R3F) + HeroFx (loads 3D only on capable devices)
config/*                          site, pricing, projects
lib/*                             i18n, zod schemas, analytics/UTM, server helpers
docs/TELEGRAM.md, docs/GEMINI.md  setup guides
```

## Environment variables

See `.env.example`. Secrets (`TELEGRAM_*`, `GEMINI_*`, `SUPABASE_*`) are read only in API routes and never sent to the browser.

- **Telegram** — `docs/TELEGRAM.md`
- **Gemini** — `docs/GEMINI.md`
- **Analytics** — set `NEXT_PUBLIC_GA_ID` and/or `NEXT_PUBLIC_META_PIXEL_ID`. Nothing loads when empty.
  Events: `Lead` (source: form / calculator / chat), `Contact` (telegram / phone / instagram), `ViewContent` (project opened),
  `CalculatorEstimate`, `ChatStarted`. UTM tags and referrer are captured on the first visit and attached to every lead.

### Supabase (optional)
Create the table, then set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (server-only key):

```sql
create table public.leads (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null,
  phone text not null,
  service text,
  message text,
  details text,
  source text,
  lang text,
  utm jsonb
);
alter table public.leads enable row level security; -- no public policies: only the service key can write
```

## Admin panel (`/admin`)

Lets the owner enter the Telegram bot token, chat id and the Gemini key without touching Vercel settings.
- Password: env `ADMIN_PASSWORD` (8+ characters). Login is rate limited; session is an httpOnly cookie for 7 days.
- Storage: a **private** Vercel Blob store connected to the project (`BLOB_READ_WRITE_TOKEN` is added automatically).
  Values saved in the panel take priority over `TELEGRAM_*` / `GEMINI_API_KEY` env variables.
- Buttons: **Найти чаты** lists chats the bot has seen (to get the chat id), **Отправить тест** sends a test message.
- Until a token is saved, leads can be forwarded to the old site's endpoint via `LEAD_FORWARD_URL` (name, phone, service, language only).

## Performance & accessibility
- Hero photo via `next/image` (AVIF/WebP, responsive sizes, preloaded); others lazy-loaded with blur placeholders.
- 3D particles are loaded with `next/dynamic` after the page is idle, and skipped with `prefers-reduced-motion`,
  Data Saver / 2G–3G, fewer than 4 CPU cores or < 4 GB memory. The canvas pauses off-screen.
- Animations use Framer Motion `LazyMotion` (small bundle); all motion is disabled with `prefers-reduced-motion`.
- Fonts are self-hosted by `next/font` (Unbounded, Manrope, JetBrains Mono with Cyrillic).
- Pages are statically generated; only `/api/*` run on demand.

## Deploying (Vercel)

`vercel.json` sets the framework, region (`fra1`, close to Uzbekistan) and security headers.

**Preview** (safe): a separate Vercel project with **Root Directory = `sardor-ai`**, framework Next.js.
Add env variables for the *Preview* environment there.

### Going live (only after you approve the preview)
Option A — new project + domain: point your domain to the new project.
Option B — replace the current `ai-studio-landing` project: Settings → General → Root Directory `landing` → `sardor-ai`,
Framework Preset → Next.js, add env variables (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `GEMINI_API_KEY`, `NEXT_PUBLIC_META_PIXEL_ID`, …),
then merge this branch into the production branch. The `/api/lead` route keeps accepting the Umra Consulting payload (`site: "umra"`).
