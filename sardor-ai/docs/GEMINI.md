# Gemini API — AI consultant

`app/api/chat/route.ts` calls the Gemini REST API on the server. The key never reaches the browser.

## 1. Get a key
1. Go to [Google AI Studio](https://aistudio.google.com/apikey) and sign in.
2. **Create API key** → copy it. This is `GEMINI_API_KEY`.
3. Check the quota/billing of the Google Cloud project the key belongs to.

## 2. Add the variables (Vercel → Settings → Environment Variables)
| Variable | Example | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | `AIza...` | required |
| `GEMINI_MODEL` | `gemini-2.5-flash` | any model that supports `generateContent`; change without code edits |
| `GEMINI_DAILY_LIMIT` | `1000` | daily cap per server instance (cost guard) |

Redeploy after adding them.

## How it behaves
- Answers in Uzbek, Russian or English (the language the client writes in), finds out the business area and
  the problem, recommends 1–2 solutions, and drafts a short brief.
- It is instructed never to invent prices, deadlines, clients or results (see `lib/ai/prompt.ts`).
- When the client gives a name and phone **and agrees**, the model returns a structured lead; the server
  validates it and the site shows a card. The request is sent to Telegram **only after** the client ticks the
  consent box and presses “Send”.
- Limits: 12 messages/minute and 60/hour per IP, 30 messages of history, 2,000 characters per message,
  plus the daily cap. Errors show a friendly message and a link to the regular form.
- Without `GEMINI_API_KEY` the chat shows: “AI consultant isn't connected yet” and a button to the form.

To change the consultant's behaviour, edit `lib/ai/prompt.ts`.
