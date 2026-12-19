/**
 * ============================================================
 *  Terminal.jsx — Website ke andar chalne wala "asli jaisa" terminal
 * ============================================================
 *  - Visitor command type karta hai → terminalCommands.jsx me dhoondte hain → output dikhate hain
 *  - ↑ / ↓ arrow = purane commands (history), Tab = autocomplete
 *  - Bahar se `ref.current.run("skills")` bulao to command apne aap
 *    type hota hai aur chalta hai (editor ka ▶ Run button yahi use karta hai)
 *  - "terminal:focus" event (Command Palette se) aane pe input pe focus
 * ============================================================
 */
import { useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { usePortfolio } from "@/context/PortfolioContext";
import { useTheme } from "@/context/ThemeContext";
import { autocomplete, commands } from "./terminalCommands";

// Shuru me dikhne wala welcome message
const welcome = () => [
  { id: "w1", type: "out", content: <span className="text-[var(--color-primary)]">Welcome to the interactive portfolio terminal ✨</span> },
  { id: "w2", type: "out", content: <span className="text-[#6b7c87]">Type <b className="text-[#d7e0e6]">help</b> to see what you can do. Try <b className="text-[#d7e0e6]">skills</b>, <b className="text-[#d7e0e6]">projects</b> or <b className="text-[#d7e0e6]">theme violet</b>.</span> },
];

let uid = 0; // Har output line ki unique id (React key ke liye)

const Prompt = () => (
  <span className="mr-2 shrink-0 select-none">
    <span className="text-[var(--color-primary)]">visitor</span>
    <span className="text-[#6b7c87]">@</span>
    <span className="text-[var(--color-highlight)]">portfolio</span>
    <span className="text-[#6b7c87]">:~$</span>
  </span>
);

export default function Terminal({ ref }) {
  const data = usePortfolio();
  const { setTheme, setMode, mode, themes } = useTheme();
  const [lines, setLines] = useState(welcome);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([]);
  const [histIdx, setHistIdx] = useState(-1); // -1 = naya command likh rahe hain
  const [busy, setBusy] = useState(false); // Auto-typing chal rahi hai
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  // Naya output aaye → terminal ke andar neeche scroll (page scroll nahi hota)
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  /** Ek command chalao aur output jodo */
  const execute = useCallback(
    (raw) => {
      const text = raw.trim();
      const echo = { id: ++uid, type: "cmd", content: raw };
      if (!text) return setLines((l) => [...l, echo]);

      const [name, ...args] = text.split(/\s+/);
      const cmd = commands[name.toLowerCase()];
      let cleared = false;

      // Commands ko jo cheezein chahiye wo sab ek "ctx" object me
      const ctx = {
        data,
        setTheme,
        setMode,
        mode,
        themes,
        history: [...history, text],
        clear: () => (cleared = true),
        goto: (id) => setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 400),
        open: (url) => url && window.open(url, "_blank", "noopener,noreferrer"),
      };

      const output = cmd
        ? cmd.run(args, ctx)
        : [<span key="e">command not found: <span className="text-red-400">{name}</span>. Type <b>help</b> for a list.</span>];

      setHistory((h) => [...h, text]);
      setHistIdx(-1);
      if (cleared) return setLines([]);
      setLines((l) => [...l, echo, ...output.map((content) => ({ id: ++uid, type: "out", content }))]);
    },
    [data, setTheme, setMode, mode, themes, history],
  );

  // Command ko type-animation ke saath chalana: run("skills")
  const runCmd = (cmd) => {
      if (busy) return;
      setBusy(true);
      let i = 0;
      const t = setInterval(() => {
        i++;
        setInput(cmd.slice(0, i));
        if (i >= cmd.length) {
          clearInterval(t);
          setTimeout(() => {
            execute(cmd);
            setInput("");
            setBusy(false);
          }, 250);
        }
      }, 45);
  };

  // Bahar (parent) se use karne ke liye: ref.current.run("skills") / ref.current.focus()
  useImperativeHandle(ref, () => ({
    run: runCmd,
    focus: () => inputRef.current?.focus({ preventScroll: true }),
  }));

  // Command palette se "Open terminal" → focus
  useEffect(() => {
    const onFocus = () => setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 600);
    window.addEventListener("terminal:focus", onFocus);
    return () => window.removeEventListener("terminal:focus", onFocus);
  }, []);

  const onKeyDown = (e) => {
    if (busy) return e.preventDefault();
    if (e.key === "Enter") {
      execute(input);
      setInput("");
    } else if (e.key === "ArrowUp") {
      // History me peeche jao
      e.preventDefault();
      if (!history.length) return;
      const idx = histIdx === -1 ? history.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(idx);
      setInput(history[idx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx === -1) return;
      const idx = histIdx + 1;
      if (idx >= history.length) {
        setHistIdx(-1);
        setInput("");
      } else {
        setHistIdx(idx);
        setInput(history[idx]);
      }
    } else if (e.key === "Tab") {
      e.preventDefault(); // Tab se focus bahar na jaye
      const done = autocomplete(input, themes);
      if (done) setInput(done);
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault(); // Ctrl+L = clear (asli terminal jaisa)
      setLines([]);
    }
  };

  // Quick command chips — mobile pe type karna mushkil hota hai
  const quick = ["help", "whoami", "skills", "projects", "contact", "sudo hire-me"];

  return (
    <div className="flex h-full flex-col">
      {/* Output area — kahin bhi click karo to input pe focus */}
      <div
        ref={scrollRef}
        onClick={() => inputRef.current?.focus({ preventScroll: true })}
        className="terminal-scroll flex-1 cursor-text overflow-y-auto p-4 text-[13px] leading-relaxed sm:p-5"
        role="log"
        aria-live="polite"
      >
        {lines.map((line) =>
          line.type === "cmd" ? (
            <div key={line.id} className="mt-2 flex flex-wrap">
              <Prompt />
              <span>{line.content}</span>
            </div>
          ) : (
            <div key={line.id} className="whitespace-pre-wrap break-words">
              {line.content}
            </div>
          ),
        )}

        {/* Current input line */}
        <div className="mt-2 flex items-center">
          <Prompt />
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => !busy && setInput(e.target.value)}
            onKeyDown={onKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            aria-label="Terminal input"
            className="min-w-0 flex-1 bg-transparent text-[#e6edf3] caret-[var(--color-primary)] outline-none"
          />
        </div>
      </div>

      {/* Quick chips */}
      <div className="flex gap-2 overflow-x-auto border-t border-white/5 px-4 py-3 [scrollbar-width:none]">
        {quick.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => runCmd(q)}
            disabled={busy}
            className="shrink-0 rounded-md border border-white/10 px-2.5 py-1 text-xs text-[#9fb0ba] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}
