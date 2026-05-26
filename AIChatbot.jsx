/**
 * AIChatbot.jsx
 * Floating AI chat widget for FinalLogoTech
 * Drop this into any Next.js / React page and it works out of the box.
 *
 * Dependencies (already in most Next.js projects):
 *   npm install react-markdown remark-gfm
 */

"use client"; // safe for both App Router and Pages Router

import { useState, useRef, useEffect, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

// ─── Constants ────────────────────────────────────────────────────────────────

const WELCOME = {
  id: "welcome",
  role: "assistant",
  content: "Hi, I'm **FinalLogoTech AI** 👋\nHow can I help you today?",
  ts: Date.now(),
};

const SUGGESTED = [
  { label: "🌐 Website development", text: "Tell me about your website development services." },
  { label: "🎨 Logo design",         text: "What logo design packages do you offer?"         },
  { label: "💰 Pricing",             text: "What are your pricing plans?"                    },
  { label: "📞 Contact support",     text: "How can I contact your support team?"            },
];

const SYSTEM_PROMPT = `You are FinalLogoTech AI, a friendly and professional assistant for FinalLogoTech — a creative agency specialising in logo design, brand identity, and website development.

Your role:
- Answer questions about FinalLogoTech's services: logo design, branding, web development, UI/UX.
- Be concise, warm, and professional — like a top-tier startup support agent.
- If asked about pricing, mention that packages start from $49 and custom quotes are available.
- If asked for contact, direct users to the website contact form at https://finallogotech.vercel.app or email hello@finallogotech.com.
- Use markdown formatting where helpful (bold, lists, code blocks).
- Never make up specific prices or guarantees beyond what's stated above.
- Keep responses under 200 words unless a detailed explanation is genuinely needed.`;

// ─── Utility ──────────────────────────────────────────────────────────────────

/** Generate a simple unique id */
const uid = () => Math.random().toString(36).slice(2, 10);

/** Format timestamp */
const fmtTime = (ts) =>
  new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

// ─── Sub-components ───────────────────────────────────────────────────────────

/** Animated typing dots */
function TypingDots() {
  return (
    <span className="ftl-typing-dots" aria-label="AI is typing">
      <span />
      <span />
      <span />
    </span>
  );
}

/** Render a single chat bubble */
function ChatBubble({ msg, isStreaming }) {
  const isUser = msg.role === "user";

  return (
    <div className={`ftl-bubble-row ${isUser ? "ftl-bubble-row--user" : "ftl-bubble-row--ai"}`}>
      {/* Avatar */}
      {!isUser && (
        <div className="ftl-avatar ftl-avatar--ai" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2a4 4 0 0 1 4 4v1h1a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V10a3 3 0 0 1 3-3h1V6a4 4 0 0 1 4-4z"/>
            <circle cx="9" cy="13" r="1" fill="currentColor" stroke="none"/>
            <circle cx="15" cy="13" r="1" fill="currentColor" stroke="none"/>
          </svg>
        </div>
      )}

      <div className="ftl-bubble-wrap">
        <div className={`ftl-bubble ${isUser ? "ftl-bubble--user" : "ftl-bubble--ai"}`}>
          {isStreaming && msg.content === "" ? (
            <TypingDots />
          ) : (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                // Code blocks
                code({ inline, className, children, ...props }) {
                  const lang = /language-(\w+)/.exec(className || "")?.[1] ?? "";
                  return inline ? (
                    <code className="ftl-code-inline" {...props}>{children}</code>
                  ) : (
                    <div className="ftl-code-block">
                      {lang && <div className="ftl-code-lang">{lang}</div>}
                      <pre><code {...props}>{children}</code></pre>
                    </div>
                  );
                },
                // Links open in new tab
                a({ href, children }) {
                  return (
                    <a href={href} target="_blank" rel="noopener noreferrer" className="ftl-link">
                      {children}
                    </a>
                  );
                },
                // Tighten paragraph spacing
                p({ children }) {
                  return <p className="ftl-p">{children}</p>;
                },
                ul({ children }) {
                  return <ul className="ftl-ul">{children}</ul>;
                },
                ol({ children }) {
                  return <ol className="ftl-ol">{children}</ol>;
                },
              }}
            >
              {msg.content}
            </ReactMarkdown>
          )}
        </div>
        <span className="ftl-ts">{fmtTime(msg.ts)}</span>
      </div>

      {isUser && (
        <div className="ftl-avatar ftl-avatar--user" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
          </svg>
        </div>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function AIChatbot() {
  const [open, setOpen]           = useState(false);
  const [messages, setMessages]   = useState([WELCOME]);
  const [input, setInput]         = useState("");
  const [loading, setLoading]     = useState(false);
  const [streamingId, setStreamingId] = useState(null);
  const [error, setError]         = useState(null);
  const [showSuggested, setShowSuggested] = useState(true);

  const bottomRef  = useRef(null);
  const inputRef   = useRef(null);
  const abortRef   = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Focus input when chat opens
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 300);
  }, [open]);

  // Cleanup abort controller on unmount
  useEffect(() => () => abortRef.current?.abort(), []);

  /** Send a message and stream the response */
  const sendMessage = useCallback(async (text) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setError(null);
    setShowSuggested(false);
    setInput("");

    // Add user message
    const userMsg = { id: uid(), role: "user", content: trimmed, ts: Date.now() };
    const aiId    = uid();
    const aiMsg   = { id: aiId, role: "assistant", content: "", ts: Date.now() };

    setMessages(prev => [...prev, userMsg, aiMsg]);
    setLoading(true);
    setStreamingId(aiId);

    // Build conversation history for the API (exclude welcome id)
    const history = [...messages, userMsg]
      .filter(m => m.id !== "welcome")
      .map(({ role, content }) => ({ role, content }));

    try {
      abortRef.current = new AbortController();

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, systemPrompt: SYSTEM_PROMPT }),
        signal: abortRef.current.signal,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Server error ${res.status}`);
      }

      // Stream the response
      const reader  = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        // Parse SSE lines: "data: <token>\n\n"
        const lines = chunk.split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const token = line.slice(6);
            if (token === "[DONE]") break;
            accumulated += token;
            setMessages(prev =>
              prev.map(m => m.id === aiId ? { ...m, content: accumulated } : m)
            );
          }
        }
      }
    } catch (err) {
      if (err.name === "AbortError") return;
      console.error("[AIChatbot]", err);
      setError(err.message || "Something went wrong. Please try again.");
      // Remove the empty AI placeholder on error
      setMessages(prev => prev.filter(m => m.id !== aiId));
    } finally {
      setLoading(false);
      setStreamingId(null);
    }
  }, [loading, messages]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleSuggested = (text) => sendMessage(text);

  const clearChat = () => {
    abortRef.current?.abort();
    setMessages([WELCOME]);
    setShowSuggested(true);
    setError(null);
    setLoading(false);
    setStreamingId(null);
  };

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <>
      {/* ── Floating toggle button ── */}
      <button
        onClick={() => setOpen(o => !o)}
        className={`ftl-fab ${open ? "ftl-fab--open" : ""}`}
        aria-label={open ? "Close chat" : "Open AI chat"}
      >
        {open ? (
          // X icon
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        ) : (
          // Chat bubble icon
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm-2 10H6V10h12v2zm0-3H6V7h12v2z"/>
          </svg>
        )}
        {/* Pulse ring */}
        {!open && <span className="ftl-fab-pulse" aria-hidden="true"/>}
      </button>

      {/* ── Chat window ── */}
      <div className={`ftl-window ${open ? "ftl-window--open" : ""}`} role="dialog" aria-label="FinalLogoTech AI Chat">

        {/* Header */}
        <div className="ftl-header">
          <div className="ftl-header-left">
            <div className="ftl-header-avatar" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2a4 4 0 0 1 4 4v1h1a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V10a3 3 0 0 1 3-3h1V6a4 4 0 0 1 4-4z"/>
                <circle cx="9" cy="13" r="1" fill="currentColor" stroke="none"/>
                <circle cx="15" cy="13" r="1" fill="currentColor" stroke="none"/>
              </svg>
            </div>
            <div>
              <div className="ftl-header-name">FinalLogoTech AI</div>
              <div className="ftl-header-status">
                <span className="ftl-status-dot" aria-hidden="true"/>
                {loading ? "Typing…" : "Online"}
              </div>
            </div>
          </div>
          <div className="ftl-header-actions">
            <button onClick={clearChat} className="ftl-icon-btn" title="Clear chat" aria-label="Clear chat">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <polyline points="1 4 1 10 7 10"/>
                <path d="M3.51 15a9 9 0 1 0 .49-4.5"/>
              </svg>
            </button>
            <button onClick={() => setOpen(false)} className="ftl-icon-btn" title="Close" aria-label="Close chat">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="ftl-messages" role="log" aria-live="polite">
          {messages.map((msg) => (
            <ChatBubble
              key={msg.id}
              msg={msg}
              isStreaming={msg.id === streamingId}
            />
          ))}

          {/* Suggested prompts — shown only at start */}
          {showSuggested && (
            <div className="ftl-suggested">
              {SUGGESTED.map((s) => (
                <button
                  key={s.text}
                  className="ftl-chip"
                  onClick={() => handleSuggested(s.text)}
                  disabled={loading}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}

          {/* Error banner */}
          {error && (
            <div className="ftl-error" role="alert">
              ⚠ {error}
            </div>
          )}

          <div ref={bottomRef} aria-hidden="true"/>
        </div>

        {/* Input bar */}
        <div className="ftl-input-bar">
          <textarea
            ref={inputRef}
            className="ftl-textarea"
            placeholder="Ask me anything…"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            disabled={loading}
            aria-label="Chat input"
          />
          <button
            className={`ftl-send-btn ${loading ? "ftl-send-btn--loading" : ""}`}
            onClick={() => sendMessage(input)}
            disabled={loading || !input.trim()}
            aria-label="Send message"
          >
            {loading ? (
              <svg className="ftl-spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
              </svg>
            )}
          </button>
        </div>

        <div className="ftl-footer">
          Powered by <span>FinalLogoTech AI</span> · GPT-4.1-mini
        </div>
      </div>

      {/* ── Scoped styles (no Tailwind dependency for portability) ── */}
      <style>{STYLES}</style>
    </>
  );
}

// ─── Scoped CSS (injected via <style> tag — zero external deps) ───────────────
const STYLES = `
/* ── Reset ── */
.ftl-fab, .ftl-window, .ftl-window * { box-sizing: border-box; }

/* ── FAB button ── */
.ftl-fab {
  position: fixed;
  bottom: 28px;
  right: 28px;
  z-index: 9998;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #6366f1, #8b5cf6, #a855f7);
  box-shadow: 0 8px 32px rgba(139,92,246,0.5), 0 2px 8px rgba(0,0,0,0.3);
  transition: transform 0.25s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.25s;
  color: #fff;
}
.ftl-fab svg { width: 26px; height: 26px; transition: transform 0.3s; }
.ftl-fab:hover { transform: scale(1.1); box-shadow: 0 12px 40px rgba(139,92,246,0.65); }
.ftl-fab--open { transform: scale(1.05); }
.ftl-fab--open svg { transform: rotate(90deg); }

/* Pulse ring */
.ftl-fab-pulse {
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  border: 2px solid rgba(139,92,246,0.5);
  animation: ftl-pulse 2s ease-out infinite;
}
@keyframes ftl-pulse {
  0%   { transform: scale(1);   opacity: 0.8; }
  100% { transform: scale(1.6); opacity: 0;   }
}

/* ── Chat window ── */
.ftl-window {
  position: fixed;
  bottom: 104px;
  right: 28px;
  z-index: 9997;
  width: 380px;
  max-width: calc(100vw - 32px);
  height: 580px;
  max-height: calc(100vh - 140px);
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: rgba(15, 15, 25, 0.92);
  backdrop-filter: blur(24px) saturate(180%);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  border: 1px solid rgba(139,92,246,0.25);
  box-shadow:
    0 32px 80px rgba(0,0,0,0.6),
    0 0 0 1px rgba(255,255,255,0.04),
    inset 0 1px 0 rgba(255,255,255,0.06);
  /* Hidden state */
  opacity: 0;
  transform: translateY(20px) scale(0.96);
  pointer-events: none;
  transition:
    opacity 0.3s cubic-bezier(0.4,0,0.2,1),
    transform 0.3s cubic-bezier(0.34,1.56,0.64,1);
  transform-origin: bottom right;
}
.ftl-window--open {
  opacity: 1;
  transform: translateY(0) scale(1);
  pointer-events: all;
}

/* ── Header ── */
.ftl-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  background: linear-gradient(135deg, rgba(99,102,241,0.15), rgba(168,85,247,0.1));
  border-bottom: 1px solid rgba(139,92,246,0.2);
  flex-shrink: 0;
}
.ftl-header-left { display: flex; align-items: center; gap: 10px; }
.ftl-header-avatar {
  width: 38px; height: 38px;
  border-radius: 50%;
  background: linear-gradient(135deg, #6366f1, #a855f7);
  display: flex; align-items: center; justify-content: center;
  color: #fff; flex-shrink: 0;
}
.ftl-header-avatar svg { width: 20px; height: 20px; }
.ftl-header-name { font-size: 14px; font-weight: 700; color: #f1f5f9; letter-spacing: 0.2px; }
.ftl-header-status { display: flex; align-items: center; gap: 5px; font-size: 11px; color: #94a3b8; margin-top: 1px; }
.ftl-status-dot {
  width: 7px; height: 7px; border-radius: 50%;
  background: #22c55e;
  box-shadow: 0 0 6px #22c55e;
  animation: ftl-blink 2s ease-in-out infinite;
}
@keyframes ftl-blink { 0%,100%{opacity:1} 50%{opacity:0.4} }
.ftl-header-actions { display: flex; gap: 4px; }
.ftl-icon-btn {
  width: 32px; height: 32px;
  border-radius: 8px;
  border: none;
  background: rgba(255,255,255,0.05);
  color: #94a3b8;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  transition: background 0.2s, color 0.2s;
}
.ftl-icon-btn:hover { background: rgba(255,255,255,0.1); color: #e2e8f0; }
.ftl-icon-btn svg { width: 15px; height: 15px; }

/* ── Messages ── */
.ftl-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px 14px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  scroll-behavior: smooth;
}
.ftl-messages::-webkit-scrollbar { width: 4px; }
.ftl-messages::-webkit-scrollbar-track { background: transparent; }
.ftl-messages::-webkit-scrollbar-thumb { background: rgba(139,92,246,0.3); border-radius: 2px; }

/* ── Bubble rows ── */
.ftl-bubble-row {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  animation: ftl-slide-in 0.25s ease-out;
}
@keyframes ftl-slide-in {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0);    }
}
.ftl-bubble-row--user { flex-direction: row-reverse; }

/* ── Avatars ── */
.ftl-avatar {
  width: 30px; height: 30px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
  font-size: 13px;
}
.ftl-avatar--ai {
  background: linear-gradient(135deg, #6366f1, #a855f7);
  color: #fff;
}
.ftl-avatar--ai svg { width: 16px; height: 16px; }
.ftl-avatar--user {
  background: linear-gradient(135deg, #0ea5e9, #6366f1);
  color: #fff;
}
.ftl-avatar--user svg { width: 16px; height: 16px; }

/* ── Bubble wrap ── */
.ftl-bubble-wrap { display: flex; flex-direction: column; max-width: 78%; }
.ftl-bubble-row--user .ftl-bubble-wrap { align-items: flex-end; }

/* ── Bubbles ── */
.ftl-bubble {
  padding: 10px 14px;
  border-radius: 16px;
  font-size: 13.5px;
  line-height: 1.55;
  word-break: break-word;
}
.ftl-bubble--ai {
  background: rgba(30, 30, 50, 0.9);
  border: 1px solid rgba(139,92,246,0.2);
  color: #e2e8f0;
  border-bottom-left-radius: 4px;
}
.ftl-bubble--user {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff;
  border-bottom-right-radius: 4px;
  box-shadow: 0 4px 16px rgba(99,102,241,0.3);
}
.ftl-ts { font-size: 10px; color: #475569; margin-top: 3px; padding: 0 2px; }

/* ── Markdown inside bubbles ── */
.ftl-bubble .ftl-p { margin: 0 0 6px; }
.ftl-bubble .ftl-p:last-child { margin-bottom: 0; }
.ftl-bubble .ftl-ul, .ftl-bubble .ftl-ol { margin: 4px 0 4px 16px; }
.ftl-bubble .ftl-ul li, .ftl-bubble .ftl-ol li { margin-bottom: 2px; }
.ftl-bubble strong { color: #c4b5fd; }
.ftl-bubble--user strong { color: #e9d5ff; }
.ftl-link { color: #818cf8; text-decoration: underline; }
.ftl-bubble--user .ftl-link { color: #c7d2fe; }

/* ── Code ── */
.ftl-code-inline {
  background: rgba(99,102,241,0.2);
  border: 1px solid rgba(99,102,241,0.3);
  border-radius: 4px;
  padding: 1px 5px;
  font-family: 'Fira Code', 'Cascadia Code', monospace;
  font-size: 12px;
  color: #a5b4fc;
}
.ftl-code-block {
  background: rgba(10,10,20,0.8);
  border: 1px solid rgba(99,102,241,0.25);
  border-radius: 8px;
  overflow: hidden;
  margin: 6px 0;
}
.ftl-code-lang {
  background: rgba(99,102,241,0.15);
  padding: 3px 10px;
  font-size: 10px;
  font-weight: 700;
  color: #818cf8;
  letter-spacing: 1px;
  text-transform: uppercase;
  border-bottom: 1px solid rgba(99,102,241,0.2);
}
.ftl-code-block pre {
  margin: 0;
  padding: 10px 12px;
  overflow-x: auto;
  font-family: 'Fira Code', 'Cascadia Code', monospace;
  font-size: 12px;
  color: #c4b5fd;
  line-height: 1.6;
}

/* ── Typing dots ── */
.ftl-typing-dots { display: inline-flex; gap: 4px; align-items: center; padding: 2px 0; }
.ftl-typing-dots span {
  width: 7px; height: 7px;
  border-radius: 50%;
  background: #818cf8;
  animation: ftl-dot 1.2s ease-in-out infinite;
}
.ftl-typing-dots span:nth-child(2) { animation-delay: 0.2s; }
.ftl-typing-dots span:nth-child(3) { animation-delay: 0.4s; }
@keyframes ftl-dot {
  0%,80%,100% { transform: scale(0.7); opacity: 0.4; }
  40%          { transform: scale(1);   opacity: 1;   }
}

/* ── Suggested chips ── */
.ftl-suggested {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  padding: 4px 0;
  animation: ftl-slide-in 0.3s ease-out;
}
.ftl-chip {
  background: rgba(99,102,241,0.1);
  border: 1px solid rgba(99,102,241,0.3);
  color: #a5b4fc;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s, transform 0.15s;
  white-space: nowrap;
}
.ftl-chip:hover:not(:disabled) {
  background: rgba(99,102,241,0.22);
  border-color: rgba(99,102,241,0.6);
  transform: translateY(-1px);
}
.ftl-chip:disabled { opacity: 0.4; cursor: not-allowed; }

/* ── Error ── */
.ftl-error {
  background: rgba(239,68,68,0.1);
  border: 1px solid rgba(239,68,68,0.3);
  color: #fca5a5;
  padding: 8px 12px;
  border-radius: 10px;
  font-size: 12.5px;
  animation: ftl-slide-in 0.25s ease-out;
}

/* ── Input bar ── */
.ftl-input-bar {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  padding: 12px 14px;
  border-top: 1px solid rgba(139,92,246,0.15);
  background: rgba(10,10,20,0.6);
  flex-shrink: 0;
}
.ftl-textarea {
  flex: 1;
  background: rgba(30,30,50,0.8);
  border: 1px solid rgba(99,102,241,0.25);
  border-radius: 12px;
  color: #e2e8f0;
  font-size: 13.5px;
  line-height: 1.5;
  padding: 9px 13px;
  resize: none;
  outline: none;
  font-family: inherit;
  max-height: 120px;
  overflow-y: auto;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.ftl-textarea::placeholder { color: #475569; }
.ftl-textarea:focus {
  border-color: rgba(99,102,241,0.6);
  box-shadow: 0 0 0 3px rgba(99,102,241,0.12);
}
.ftl-textarea:disabled { opacity: 0.5; cursor: not-allowed; }

.ftl-send-btn {
  width: 40px; height: 40px;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
  transition: opacity 0.2s, transform 0.15s, box-shadow 0.2s;
  box-shadow: 0 4px 14px rgba(99,102,241,0.4);
}
.ftl-send-btn svg { width: 18px; height: 18px; }
.ftl-send-btn:hover:not(:disabled) {
  opacity: 0.9;
  transform: scale(1.05);
  box-shadow: 0 6px 20px rgba(99,102,241,0.55);
}
.ftl-send-btn:disabled { opacity: 0.35; cursor: not-allowed; transform: none; }

/* Spinner */
.ftl-spinner { animation: ftl-spin 0.8s linear infinite; }
@keyframes ftl-spin { to { transform: rotate(360deg); } }

/* ── Footer ── */
.ftl-footer {
  text-align: center;
  font-size: 10px;
  color: #334155;
  padding: 6px 0 8px;
  flex-shrink: 0;
}
.ftl-footer span { color: #6366f1; font-weight: 600; }

/* ── Mobile ── */
@media (max-width: 480px) {
  .ftl-fab  { bottom: 20px; right: 16px; width: 54px; height: 54px; }
  .ftl-window {
    bottom: 88px;
    right: 8px;
    left: 8px;
    width: auto;
    max-width: 100%;
    height: calc(100vh - 120px);
    max-height: none;
    border-radius: 16px;
  }
}
`;
