# Telegram Bot API — receiving leads

Every request from the site (contact form, calculator, AI consultant) is sent to your Telegram chat by
`app/api/lead/route.ts`. The bot token never reaches the browser.

## 1. Create a bot
1. Open [@BotFather](https://t.me/BotFather) → `/newbot` → choose a name and username.
2. Copy the token (`123456789:AA...`). This is `TELEGRAM_BOT_TOKEN`.
   You can reuse the bot that already receives leads from the current site (its token is already in the
   Vercel project `ai-studio-landing` → Settings → Environment Variables).

## 2. Choose where leads arrive
- **Group (recommended):** create a group, add the bot, send any message in the group.
- **Personal chat:** open the bot and press **Start**.

## 3. Find the chat id
Open in a browser (replace TOKEN):
```
https://api.telegram.org/botTOKEN/getUpdates
```
Find `"chat":{"id": ...}`. Groups have a negative id such as `-1001234567890`. This is `TELEGRAM_CHAT_ID`.
The current site sends leads to the group `-5534456848` (from `landing/api/lead.js`); you can reuse it.

## 4. Add the variables
Vercel → Project → Settings → Environment Variables → add `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`
for **Production** and **Preview** → redeploy.

## 5. Check
Submit the form on the site. A message “🆕 Yangi ariza — SARDOR.AI” should arrive with name, phone, service,
source (form / calculator / AI), language and UTM tags.

If it doesn't arrive: open Vercel → Deployment → Logs and look for `telegram error 4xx`:
- `401` — wrong token; `400 chat not found` — wrong chat id or the bot isn't in the group;
- `403 bot was blocked` — unblock the bot / press Start.

Without the variables the site shows a clear “requests aren't set up yet” message with Telegram/phone links —
it never pretends that a request was sent.
