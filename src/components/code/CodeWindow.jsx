/**
 * ============================================================
 *  CodeWindow.jsx — VS Code jaisa editor (tabs + line numbers + typing)
 * ============================================================
 *  - `files` = [{ name, lang, code, run }] — har file ek tab
 *  - Tab khulte hi code letter-by-letter "type" hota hai (sirf pehli baar)
 *  - ▶ Run → onRun(file.run) → terminal me command chalta hai
 *  - Copy → code clipboard me
 *  Typing tabhi shuru hoti hai jab editor screen pe dikhe (IntersectionObserver).
 * ============================================================
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, FileCode2, FileJson, Play, Terminal as TermIcon } from "lucide-react";
import { tokenize } from "@/utils/highlight";

// File type ke hisaab se tab ka icon
const fileIcon = { js: FileCode2, json: FileJson, bash: TermIcon };

export default function CodeWindow({ files, onRun }) {
  const [active, setActive] = useState(0);
  const [typed, setTyped] = useState(0); // Kitne characters type ho chuke
  const [visible, setVisible] = useState(false); // Editor screen pe hai?
  const [copied, setCopied] = useState(false);
  const doneTabs = useRef(new Set()); // Jo tabs ek baar type ho chuke (dobara animation nahi)
  const boxRef = useRef(null);

  const file = files[active];
  const full = file.code;
  const done = typed >= full.length;

  // Screen pe aane ka pata lagao
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Typing animation: har 16ms me 3 characters
  useEffect(() => {
    if (!visible || done) return;
    const t = setTimeout(() => setTyped((n) => Math.min(full.length, n + 3)), 16);
    return () => clearTimeout(t);
  }, [visible, typed, done, full.length]);

  // Type poora hua → yaad rakho
  useEffect(() => {
    if (done) doneTabs.current.add(active);
  }, [done, active]);

  const switchTab = (i) => {
    setActive(i);
    // Pehle type ho chuka tab → seedha poora code; naya → 0 se typing
    setTyped(doneTabs.current.has(i) ? Infinity : 0);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(full);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* Clipboard permission nahi mili — chupchaap ignore */
    }
  };

  // Jitna type hua utne ka highlight (useMemo → har render pe dobara tokenize na ho)
  const shown = full.slice(0, typed);
  const tokens = useMemo(() => tokenize(shown), [shown]);
  const lineCount = shown.split("\n").length;

  return (
    <div ref={boxRef} className="code-surface flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
      {/* Window title bar: 3 dots + tabs */}
      <div className="flex items-center gap-4 border-b border-white/5 bg-white/[0.03] px-4">
        <div className="flex gap-1.5 py-3.5" aria-hidden="true">
          <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
          <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
          <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        </div>
        <div className="flex min-w-0 flex-1 overflow-x-auto [scrollbar-width:none]" role="tablist">
          {files.map((f, i) => {
            const Icon = fileIcon[f.lang] || FileCode2;
            return (
              <button
                key={f.name}
                role="tab"
                aria-selected={i === active}
                onClick={() => switchTab(i)}
                className={`flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-xs transition-colors ${
                  i === active ? "border-[var(--color-primary)] text-[#e6edf3]" : "border-transparent text-[#6b7c87] hover:text-[#b5c2ca]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {f.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Code area: line numbers + highlighted code */}
      <div className="relative flex-1 overflow-auto p-4 text-[13px] leading-6 sm:p-5">
        <div className="flex">
          <div className="mr-4 select-none text-right text-[#3c4a53]" aria-hidden="true">
            {Array.from({ length: lineCount }, (_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          {/* whitespace-pre → lines wrap nahi hoti (line numbers barabar rehte hain); lambi line pe sideways scroll */}
          <pre className="flex-1 whitespace-pre">
            <code>
              {tokens.map((t, i) =>
                t.type === "plain" ? t.value : <span key={i} className={`tok-${t.type}`}>{t.value}</span>,
              )}
              {!done && <span className="code-caret" />}
            </code>
          </pre>
        </div>
      </div>

      {/* Bottom bar: language + actions (VS Code status bar jaisa) */}
      <div className="flex items-center justify-between border-t border-white/5 bg-white/[0.03] px-4 py-2.5 text-xs text-[#6b7c87]">
        <span className="uppercase tracking-wider">{file.lang}</span>
        <div className="flex items-center gap-2">
          <button onClick={copy} className="flex items-center gap-1.5 rounded-md px-2 py-1 transition-colors hover:bg-white/5 hover:text-[#e6edf3]">
            {copied ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
          <button
            onClick={() => onRun(file.run)}
            className="flex items-center gap-1.5 rounded-md bg-[var(--color-primary)] px-3 py-1 font-medium text-white transition hover:brightness-110"
          >
            <Play className="h-3.5 w-3.5 fill-current" /> Run
          </button>
        </div>
      </div>
    </div>
  );
}
