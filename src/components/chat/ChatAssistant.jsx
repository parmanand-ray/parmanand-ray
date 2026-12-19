/**
 * ============================================================
 *  ChatAssistant.jsx — Floating AI Portfolio Assistant
 * ============================================================
 *  Neeche-right me ✨ button → chat window khulti hai. Visitor sawaal poochta hai
 *  ("What technologies does he know?") aur jawab word-by-word stream hota hai.
 *
 *  Backend: POST /api/chat (server/src/routes/chat.js)
 *   - Ollama (local LLM) chal raha hai → asli AI jawab (badge: "AI · llama3.2")
 *   - Nahi chal raha (jaise Render free pe) → portfolio data se turant jawab
 *
 *  Doosri jagah se kholna ho (terminal ka `ask` command, Ctrl+K palette):
 *    window.dispatchEvent(new CustomEvent("chat:open", { detail: { question: "..." } }))
 *
 *  Conversation sessionStorage me save hoti hai — page refresh pe chat bani rehti hai,
 *  tab band karne pe saaf.
 * ============================================================
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { Bot, RotateCcw, SendHorizontal, Sparkles, Square, X } from "lucide-react";
import { API_URL } from "@/api/client";
import { usePortfolio } from "@/context/PortfolioContext";
import ChatMarkdown from "./ChatMarkdown";

const STORAGE_KEY = "portfolio_chat";
const SUGGESTIONS = [
  "What technologies does he know?",
  "Explain his projects.",
  "What is his work experience?",
  "How can I contact him?",
];

// sessionStorage se purani chat (galat/purana data ho to khaali list)
function loadMessages() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved.filter((m) => m.content && !m.pending) : [];
  } catch {
    return [];
  }
}

export default function ChatAssistant() {
  const { profile } = usePortfolio();
  const firstName = profile.name.split(" ")[0];
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(loadMessages);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false); // 8 sec se zyada → "server jaag raha hai" hint
  const [status, setStatus] = useState(null); // { llm, model }
  const abortRef = useRef(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const messagesRef = useRef(messages); // send() me hamesha latest messages mile

  // Chat save karo (sirf poore messages) + ref ko latest rakho
  useEffect(() => {
    messagesRef.current = messages;
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.filter((m) => !m.pending).slice(-30)));
  }, [messages]);

  // Pehli baar khulne pe pata karo LLM chal raha hai ya nahi (badge ke liye)
  useEffect(() => {
    if (!open || status) return;
    fetch(`${API_URL}/api/chat/status`)
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => setStatus({ llm: false }));
  }, [open, status]);

  // Naya text aate hi neeche scroll
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, open]);

  // Chat khula hai to <html data-chat-open> lagao → CSS "back to top" button chhupa deta hai
  // (warna wo chat panel ke neeche wale hisse ke upar aa jaata hai)
  useEffect(() => {
    const root = document.documentElement;
    if (open) root.dataset.chatOpen = "";
    else delete root.dataset.chatOpen;
    return () => delete root.dataset.chatOpen;
  }, [open]);

  // Khulte hi input pe focus; Esc se band
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 150);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  /** Aakhri (assistant wale) message ko update karna */
  const patchLast = (fn) =>
    setMessages((list) => {
      const copy = [...list];
      copy[copy.length - 1] = fn(copy[copy.length - 1]);
      return copy;
    });

  const send = useCallback(async (raw) => {
    const text = raw.trim().slice(0, 500);
    if (!text || abortRef.current) return;

    // Pichhli baat-cheet (LLM follow-up samajh sake) — sirf pichhle 6
    const history = messagesRef.current
      .filter((m) => !m.error)
      .slice(-6)
      .map(({ role, content }) => ({ role, content }));

    setInput("");
    setMessages((list) => [...list, { role: "user", content: text }, { role: "assistant", content: "", pending: true }]);
    setBusy(true);
    setSlow(false);
    const slowTimer = setTimeout(() => setSlow(true), 8000);

    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history }),
        signal: controller.signal,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Something went wrong.");
      }
      const source = res.headers.get("X-Chat-Source") || "fallback";
      patchLast((m) => ({ ...m, source }));

      // Stream padho — jaise jaise tukde aayein, message me jodte jao
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        patchLast((m) => ({ ...m, content: m.content + chunk }));
      }
      patchLast((m) => ({ ...m, pending: false, content: m.content || "Sorry, I couldn't come up with an answer." }));
    } catch (err) {
      if (err.name === "AbortError") {
        patchLast((m) => ({ ...m, pending: false, content: m.content ? `${m.content}\n\n_(stopped)_` : "_(stopped)_" }));
      } else {
        const msg = err.message === "Failed to fetch" ? "I couldn't reach the server. Please try again in a moment." : err.message;
        patchLast((m) => ({ ...m, pending: false, error: true, content: msg }));
      }
    } finally {
      clearTimeout(slowTimer);
      abortRef.current = null;
      setBusy(false);
      setSlow(false);
    }
  }, []);

  // Bahar se kholna: terminal `ask ...` / command palette
  useEffect(() => {
    const onOpen = (e) => {
      setOpen(true);
      if (e.detail?.question) send(e.detail.question);
    };
    window.addEventListener("chat:open", onOpen);
    return () => window.removeEventListener("chat:open", onOpen);
  }, [send]);

  const stop = () => abortRef.current?.abort();
  const reset = () => {
    stop();
    setMessages([]);
  };

  const onSubmit = (e) => {
    e.preventDefault();
    send(input);
  };

  return (
    <>
      {/* ---------- Chat window ---------- */}
      <div
        role="dialog"
        aria-label={`Chat with ${firstName}'s AI assistant`}
        aria-hidden={!open}
        className={`fixed inset-x-3 bottom-24 z-[70] flex h-[min(620px,calc(100dvh-8rem))] origin-bottom-right flex-col overflow-hidden rounded-3xl glass-strong shadow-2xl shadow-black/30 transition-all duration-300 sm:inset-x-auto sm:right-6 sm:w-[400px] ${open ? "scale-100 opacity-100" : "pointer-events-none scale-90 opacity-0"}`}
      >
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-border px-5 py-4">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary to-highlight text-primary-foreground">
            <Bot className="h-5 w-5" />
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-background bg-green-500" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold leading-tight text-foreground">Ask about {firstName}</p>
            <p className="truncate text-xs text-muted-foreground">
              {status?.llm ? `AI · ${status.model} · running locally` : "Instant answers from portfolio data"}
            </p>
          </div>
          {messages.length > 0 && (
            <button type="button" onClick={reset} aria-label="Clear chat" title="Clear chat" className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-surface hover:text-foreground" tabIndex={open ? 0 : -1}>
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
          <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-surface hover:text-foreground" tabIndex={open ? 0 : -1}>
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Messages */}
        <div ref={listRef} className="terminal-scroll flex-1 space-y-4 overflow-y-auto px-5 py-5 text-sm leading-relaxed" aria-live="polite">
          {/* Welcome */}
          <div className="flex gap-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
            <div className="rounded-2xl rounded-tl-sm bg-surface px-4 py-3 text-foreground/90">
              Hi! 👋 I&apos;m {firstName}&apos;s portfolio assistant. Ask me anything about his skills, projects, experience or how to get in touch.
            </div>
          </div>

          {/* Suggestion chips (sirf shuru me) */}
          {messages.length === 0 && (
            <div className="flex flex-wrap gap-2 pl-9">
              {SUGGESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => send(q)}
                  tabIndex={open ? 0 : -1}
                  className="rounded-full border border-primary/30 bg-primary/5 px-3 py-1.5 text-left text-xs text-primary transition-colors hover:border-primary hover:bg-primary/10"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {messages.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 text-primary-foreground">{m.content}</div>
              </div>
            ) : (
              <div key={i} className="flex gap-2.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                  <Sparkles className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0 max-w-[85%]">
                  <div className={`rounded-2xl rounded-tl-sm px-4 py-3 ${m.error ? "border border-red-500/30 bg-red-500/10 text-red-500" : "bg-surface text-foreground/90"}`}>
                    {m.pending && !m.content ? (
                      // "Typing" wale teen dots
                      <span className="flex items-center gap-1 py-1" aria-label="Thinking">
                        {[0, 150, 300].map((d) => (
                          <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: `${d}ms` }} />
                        ))}
                      </span>
                    ) : (
                      <ChatMarkdown text={m.content} />
                    )}
                    {m.pending && m.content && <span className="code-caret ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 bg-primary" />}
                  </div>
                  {m.pending && !m.content && slow && (
                    <p className="mt-1.5 pl-1 text-xs text-muted-foreground">Waking up the server, this can take a few seconds…</p>
                  )}
                  {!m.pending && !m.error && m.source && (
                    <p className="mt-1 pl-1 text-[11px] text-muted-foreground">{m.source === "llm" ? "✨ AI generated" : "⚡ Instant answer"}</p>
                  )}
                </div>
              </div>
            ),
          )}
        </div>

        {/* Input */}
        <form onSubmit={onSubmit} className="border-t border-border p-3">
          <div className="flex items-center gap-2 rounded-2xl border border-border bg-surface/70 px-3 py-1.5 focus-within:border-primary/60">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={500}
              placeholder={`Ask about ${firstName}'s work…`}
              aria-label="Your question"
              tabIndex={open ? 0 : -1}
              className="min-w-0 flex-1 bg-transparent py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            {busy ? (
              <button type="button" onClick={stop} aria-label="Stop" tabIndex={open ? 0 : -1} className="flex h-9 w-9 items-center justify-center rounded-xl bg-foreground/10 text-foreground hover:bg-foreground/20">
                <Square className="h-3.5 w-3.5 fill-current" />
              </button>
            ) : (
              <button type="submit" disabled={!input.trim()} aria-label="Send" tabIndex={open ? 0 : -1} className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-opacity disabled:opacity-40">
                <SendHorizontal className="h-4 w-4" />
              </button>
            )}
          </div>
          <p className="mt-2 text-center text-[10px] text-muted-foreground">Answers are based on this portfolio · AI can make mistakes</p>
        </form>
      </div>

      {/* ---------- Floating button ---------- */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close AI assistant" : "Open AI assistant"}
        aria-expanded={open}
        className="group fixed bottom-6 right-6 z-[70] flex h-14 items-center gap-2 rounded-full bg-gradient-to-br from-primary to-highlight pl-4 pr-4 text-primary-foreground shadow-lg shadow-primary/30 transition-transform hover:scale-105 sm:pr-5"
      >
        {!open && <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-primary/30 [animation-duration:2.5s] [animation-iteration-count:3]" />}
        {open ? <X className="h-6 w-6" /> : <Sparkles className="h-6 w-6" />}
        <span className="hidden text-sm font-semibold sm:inline">{open ? "Close" : "Ask AI"}</span>
      </button>
    </>
  );
}
