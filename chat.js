/**
 * pages/api/chat.js
 * Secure streaming chat API route for FinalLogoTech AI
 *
 * Uses OpenAI streaming (SSE) so the frontend receives tokens in real-time.
 * The API key never leaves the server — it is read from process.env only.
 *
 * Environment variable required:
 *   OPENAI_API_KEY=sk-...
 *
 * Add to .env.local (never commit this file):
 *   OPENAI_API_KEY=sk-your-key-here
 */

// ─── Config ───────────────────────────────────────────────────────────────────

export const config = {
  api: {
    // Required for streaming — disable Next.js body parsing
    bodyParser: true,
    // Allow up to 30 seconds for streaming responses
    responseLimit: false,
  },
};

// ─── Constants ────────────────────────────────────────────────────────────────

const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";
const MODEL          = "gpt-4.1-mini";
const MAX_TOKENS     = 600;
const TEMPERATURE    = 0.7;

/** Maximum messages to keep in context (prevents token overflow) */
const MAX_HISTORY    = 20;

/** Allowed HTTP methods */
const ALLOWED_METHODS = ["POST"];

// ─── Rate limiting (simple in-memory, resets on cold start) ──────────────────
// For production, replace with Redis / Upstash rate limiting.

const rateLimitMap = new Map(); // ip -> { count, resetAt }
const RATE_LIMIT   = 30;        // requests per window
const RATE_WINDOW  = 60_000;    // 1 minute in ms

function checkRateLimit(ip) {
  const now  = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW });
    return true;
  }
  if (entry.count >= RATE_LIMIT) return false;
  entry.count++;
  return true;
}

// ─── Input validation ─────────────────────────────────────────────────────────

function validateMessages(messages) {
  if (!Array.isArray(messages)) return false;
  if (messages.length === 0)    return false;
  if (messages.length > MAX_HISTORY) return false;

  return messages.every(
    m =>
      m &&
      typeof m === "object" &&
      ["user", "assistant", "system"].includes(m.role) &&
      typeof m.content === "string" &&
      m.content.length > 0 &&
      m.content.length <= 4000
  );
}

// ─── Handler ──────────────────────────────────────────────────────────────────

export default async function handler(req, res) {
  // ── Method guard ──
  if (!ALLOWED_METHODS.includes(req.method)) {
    res.setHeader("Allow", ALLOWED_METHODS);
    return res.status(405).json({ error: "Method not allowed" });
  }

  // ── API key guard ──
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.error("[chat.js] OPENAI_API_KEY is not set");
    return res.status(500).json({ error: "Server configuration error" });
  }

  // ── Rate limiting ──
  const ip =
    req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
    req.socket?.remoteAddress ||
    "unknown";

  if (!checkRateLimit(ip)) {
    return res.status(429).json({ error: "Too many requests. Please wait a moment." });
  }

  // ── Parse & validate body ──
  const { messages, systemPrompt } = req.body ?? {};

  if (!validateMessages(messages)) {
    return res.status(400).json({ error: "Invalid messages format" });
  }

  // ── Build OpenAI payload ──
  const systemMessage = {
    role: "system",
    content:
      typeof systemPrompt === "string" && systemPrompt.length < 2000
        ? systemPrompt
        : "You are a helpful assistant for FinalLogoTech.",
  };

  // Trim history to avoid token overflow
  const trimmedMessages = messages.slice(-MAX_HISTORY);

  const payload = {
    model:       MODEL,
    messages:    [systemMessage, ...trimmedMessages],
    max_tokens:  MAX_TOKENS,
    temperature: TEMPERATURE,
    stream:      true,
  };

  // ── Call OpenAI with streaming ──
  let openAIRes;
  try {
    openAIRes = await fetch(OPENAI_API_URL, {
      method:  "POST",
      headers: {
        "Content-Type":  "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    });
  } catch (networkErr) {
    console.error("[chat.js] Network error calling OpenAI:", networkErr);
    return res.status(502).json({ error: "Failed to reach AI service" });
  }

  // ── Handle OpenAI errors ──
  if (!openAIRes.ok) {
    let errBody = {};
    try { errBody = await openAIRes.json(); } catch {}
    console.error("[chat.js] OpenAI error:", openAIRes.status, errBody);

    const status  = openAIRes.status;
    const message =
      status === 401 ? "Invalid API key"          :
      status === 429 ? "AI service rate limited"  :
      status === 503 ? "AI service unavailable"   :
      errBody?.error?.message || `OpenAI error ${status}`;

    return res.status(status >= 500 ? 502 : status).json({ error: message });
  }

  // ── Stream SSE back to client ──
  res.setHeader("Content-Type",  "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection",    "keep-alive");
  res.setHeader("X-Accel-Buffering", "no"); // disable Nginx buffering

  const reader  = openAIRes.body.getReader();
  const decoder = new TextDecoder();

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split("\n");

      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        const data = line.slice(6).trim();
        if (data === "[DONE]") {
          res.write("data: [DONE]\n\n");
          break;
        }

        try {
          const parsed = JSON.parse(data);
          const token  = parsed.choices?.[0]?.delta?.content;
          if (token) {
            // Forward each token as an SSE event
            res.write(`data: ${token}\n\n`);
          }
        } catch {
          // Skip malformed JSON chunks
        }
      }
    }
  } catch (streamErr) {
    // Client disconnected mid-stream — not an error
    if (streamErr.name !== "AbortError") {
      console.error("[chat.js] Stream error:", streamErr);
    }
  } finally {
    reader.releaseLock();
    res.end();
  }
}
