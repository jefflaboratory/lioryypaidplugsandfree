# FinalLogoTech AI Chatbot — Integration Guide

## 1. Install dependencies

```bash
npm install react-markdown remark-gfm
```

## 2. Copy files into your Next.js project

```
components/AIChatbot.jsx  →  your-project/components/AIChatbot.jsx
pages/api/chat.js         →  your-project/pages/api/chat.js
```

> **App Router users:** move `pages/api/chat.js` to `app/api/chat/route.js`
> and see the App Router note at the bottom of this file.

## 3. Set your API key

Create `.env.local` in your project root (copy from `.env.local.example`):

```bash
cp .env.local.example .env.local
# then edit .env.local and paste your OpenAI key
```

On Vercel: go to **Project → Settings → Environment Variables** and add:
- Key: `OPENAI_API_KEY`
- Value: `sk-your-key`
- Environment: Production + Preview + Development

## 4. Add the chatbot to your page

```jsx
// pages/index.js  (or any page / layout)
import AIChatbot from '../components/AIChatbot';

export default function Home() {
  return (
    <>
      {/* ... your existing page content ... */}
      <AIChatbot />
    </>
  );
}
```

For **App Router** (`app/layout.js`):

```jsx
"use client";
import AIChatbot from '../components/AIChatbot';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <AIChatbot />
      </body>
    </html>
  );
}
```

## 5. Run locally

```bash
npm run dev
# open http://localhost:3000
# click the purple chat button bottom-right
```

---

## App Router API route (alternative to pages/api/chat.js)

If your project uses the App Router, create `app/api/chat/route.js`:

```js
import { NextResponse } from 'next/server';

const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

export async function POST(req) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: 'No API key' }, { status: 500 });

  const { messages, systemPrompt } = await req.json();

  const openAIRes = await fetch(OPENAI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4.1-mini',
      messages: [{ role: 'system', content: systemPrompt }, ...messages.slice(-20)],
      max_tokens: 600,
      temperature: 0.7,
      stream: true,
    }),
  });

  // Pass the stream straight through
  return new Response(openAIRes.body, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
```

---

## Customisation

| What                  | Where                                      |
|-----------------------|--------------------------------------------|
| Welcome message       | `WELCOME.content` in `AIChatbot.jsx`       |
| Suggested prompts     | `SUGGESTED` array in `AIChatbot.jsx`       |
| AI personality        | `SYSTEM_PROMPT` in `AIChatbot.jsx`         |
| Model                 | `MODEL` constant in `pages/api/chat.js`    |
| Max response length   | `MAX_TOKENS` in `pages/api/chat.js`        |
| Rate limit            | `RATE_LIMIT` / `RATE_WINDOW` in `chat.js`  |
| Colors                | CSS variables in `STYLES` in `AIChatbot.jsx` |

---

## Security notes

- The `OPENAI_API_KEY` is **only read server-side** in `pages/api/chat.js`.
- It is never sent to the browser or exposed in any client bundle.
- Basic rate limiting (30 req/min per IP) is included.
- For production, replace the in-memory rate limiter with Upstash Redis.
- Input is validated and capped at 4000 chars per message, 20 messages max.
