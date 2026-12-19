/**
 * ============================================================
 *  ArchitectureViewer.jsx — Project ka "andar se" view (modal)
 * ============================================================
 *  Personal project card pe "Architecture" button → ye modal khulta hai.
 *  5 tabs:
 *   1) Architecture → Client → Server → Data/Services ka diagram (beech me chalti "data" lines)
 *   2) API Flow     → ek request ka safar (step-by-step, apne aap highlight) + endpoints table
 *   3) Database     → tables/collections ke cards; kisi pe hover → uske relations highlight
 *   4) Auth         → login/signup flow ke steps
 *   5) Decisions    → "ye technology kyun chuni"
 *
 *  Data `project.architecture` se aata hai (admin panel → Projects → JSON field).
 *  Shape ka example: src/data/defaultData.js me Talko project.
 *  Koi tab ka data khali ho to wo tab dikhta hi nahi.
 * ============================================================
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowRight, Database, KeyRound, Lightbulb, Network, Route, ShieldCheck, X } from "lucide-react";

/* ---------- 1) System architecture ---------- */
function ArchitectureTab({ arch }) {
  const layers = arch.layers || [];
  return (
    <div>
      {arch.summary && <p className="mb-8 max-w-3xl text-muted-foreground">{arch.summary}</p>}
      <div className="flex flex-col items-stretch gap-3 lg:flex-row lg:items-center">
        {layers.map((layer, li) => (
          <div key={layer.name} className="contents">
            <div className="flex-1 rounded-2xl border border-dashed border-primary/30 bg-primary/[0.03] p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">{layer.name}</p>
              <div className="space-y-2.5">
                {layer.nodes.map((n) => (
                  <div key={n.label} className="rounded-xl border border-border bg-surface px-4 py-3 shadow-sm">
                    <p className="font-semibold text-foreground">{n.label}</p>
                    {n.detail && <p className="mt-0.5 font-mono text-xs text-muted-foreground">{n.detail}</p>}
                  </div>
                ))}
              </div>
            </div>
            {/* Layers ke beech chalti hui "data" line */}
            {li < layers.length - 1 && (
              <div className="flex shrink-0 items-center justify-center text-primary" aria-hidden="true">
                <div className="flow-line hidden h-1 w-10 rounded-full lg:block" />
                <ArrowRight className="hidden h-5 w-5 -ml-1 lg:block" />
                <div className="flex flex-col items-center lg:hidden">
                  <div className="flow-line-v h-6 w-1 rounded-full" />
                  <ArrowDown className="-mt-1 h-5 w-5" />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- 2) API flow ---------- */
const METHOD_CLASS = {
  GET: "bg-primary/15 text-primary",
  POST: "bg-highlight/15 text-highlight",
  PUT: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  PATCH: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  DELETE: "bg-red-500/15 text-red-600 dark:text-red-400",
  WS: "bg-violet-500/15 text-violet-600 dark:text-violet-400",
};

function StepList({ steps, autoplay = true }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  // Har 1.8 sec me agla step highlight (hover kiya to ruk jaata hai)
  useEffect(() => {
    if (!autoplay || paused || steps.length < 2) return;
    const id = setInterval(() => setActive((a) => (a + 1) % steps.length), 1800);
    return () => clearInterval(id);
  }, [autoplay, paused, steps.length]);

  return (
    <ol className="relative space-y-3" onMouseLeave={() => setPaused(false)}>
      {steps.map((s, i) => (
        <li
          key={i}
          onMouseEnter={() => {
            setPaused(true);
            setActive(i);
          }}
          className={`flex gap-3 rounded-xl border p-3 transition-all duration-300 ${i === active ? "border-primary/60 bg-primary/10" : "border-border bg-surface/60"}`}
        >
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${i === active ? "bg-primary text-primary-foreground" : "bg-border text-muted-foreground"}`}
          >
            {i + 1}
          </span>
          <span className={`pt-0.5 text-sm ${i === active ? "text-foreground" : "text-muted-foreground"}`}>{s}</span>
        </li>
      ))}
    </ol>
  );
}

function ApiTab({ api }) {
  return (
    <div className="grid gap-8 lg:grid-cols-5">
      {api.steps?.length > 0 && (
        <div className="lg:col-span-2">
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-[0.15em] text-muted-foreground">Request lifecycle</h4>
          <StepList steps={api.steps} />
        </div>
      )}
      {api.endpoints?.length > 0 && (
        <div className={api.steps?.length ? "lg:col-span-3" : "lg:col-span-5"}>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-[0.15em] text-muted-foreground">Endpoints</h4>
          <div className="overflow-hidden rounded-2xl border border-border">
            {api.endpoints.map((e, i) => (
              <div key={i} className={`flex items-start gap-3 px-4 py-3 text-sm ${i % 2 ? "bg-surface/40" : "bg-surface/80"}`}>
                <span className={`w-16 shrink-0 rounded-md px-2 py-0.5 text-center font-mono text-[11px] font-bold ${METHOD_CLASS[e.method] || METHOD_CLASS.GET}`}>
                  {e.method}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="break-all font-mono text-xs text-foreground">{e.path}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{e.desc}</p>
                </div>
                {e.auth && (
                  <span title="Login required" className="flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground">
                    <KeyRound className="h-3.5 w-3.5" /> auth
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- 3) Database schema ---------- */
function DatabaseTab({ db }) {
  const [focus, setFocus] = useState(null); // jis entity pe hover hai
  const entities = db.entities || [];
  const relations = useMemo(() => db.relations || [], [db.relations]);
  // Hover wali entity se jude entities ke naam
  const linked = useMemo(() => {
    if (!focus) return null;
    const set = new Set([focus]);
    relations.forEach((r) => {
      if (r.from === focus) set.add(r.to);
      if (r.to === focus) set.add(r.from);
    });
    return set;
  }, [focus, relations]);

  if (!entities.length) return <p className="text-muted-foreground">This project doesn&apos;t use a database.</p>;

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {entities.map((ent) => {
          const dim = linked && !linked.has(ent.name);
          return (
            <div
              key={ent.name}
              onMouseEnter={() => setFocus(ent.name)}
              onMouseLeave={() => setFocus(null)}
              className={`overflow-hidden rounded-2xl border bg-surface transition-all duration-300 ${focus === ent.name ? "border-primary shadow-lg shadow-primary/10" : linked?.has(ent.name) ? "border-primary/50" : "border-border"} ${dim ? "opacity-40" : ""}`}
            >
              <div className="flex items-center gap-2 border-b border-border bg-primary/10 px-4 py-2.5">
                <Database className="h-4 w-4 text-primary" />
                <span className="font-semibold text-foreground">{ent.name}</span>
              </div>
              <ul className="divide-y divide-border/60 font-mono text-xs">
                {ent.fields.map((f) => (
                  <li key={f.name} className="flex items-center gap-2 px-4 py-2">
                    <span className="text-foreground">{f.name}</span>
                    <span className="ml-auto text-primary">{f.type}</span>
                    {f.note && <span className="rounded bg-border/70 px-1.5 py-0.5 font-sans text-[10px] text-muted-foreground">{f.note}</span>}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {relations.length > 0 && (
        <div className="mt-6">
          <h4 className="mb-3 text-sm font-semibold uppercase tracking-[0.15em] text-muted-foreground">Relations</h4>
          <div className="flex flex-wrap gap-2">
            {relations.map((r, i) => {
              const on = focus && (r.from === focus || r.to === focus);
              return (
                <span
                  key={i}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-xs transition-colors ${on ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted-foreground"}`}
                >
                  {r.from}
                  <span className="rounded bg-primary/15 px-1.5 text-[10px] font-bold text-primary">{r.type}</span>
                  {r.to}
                  {r.label && <span className="text-muted-foreground">· {r.label}</span>}
                </span>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Tip: hover a table to highlight its relations.</p>
        </div>
      )}
    </div>
  );
}

/* ---------- 4) Auth flow ---------- */
function AuthTab({ auth }) {
  if (!auth.steps?.length) return <p className="text-muted-foreground">This project has no user authentication.</p>;
  return (
    <div className="max-w-2xl">
      <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-2 text-sm text-foreground">
        <ShieldCheck className="h-4 w-4 text-primary" /> {auth.method}
      </div>
      <StepList steps={auth.steps} />
    </div>
  );
}

/* ---------- 5) Tech decisions ---------- */
function DecisionsTab({ decisions }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {decisions.map((d) => (
        <div key={d.tech} className="rounded-2xl border border-border bg-surface/70 p-5">
          <p className="mb-2 flex items-center gap-2 font-semibold text-foreground">
            <Lightbulb className="h-4 w-4 text-primary" /> {d.tech}
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">{d.why}</p>
        </div>
      ))}
    </div>
  );
}

/* ================= Modal ================= */
export default function ArchitectureViewer({ project, onClose }) {
  const arch = project.architecture || {};
  const closeRef = useRef(null);

  // Sirf wahi tabs jinka data hai
  const tabs = [
    arch.layers?.length && { id: "arch", label: "Architecture", icon: Network },
    (arch.apiFlow?.steps?.length || arch.apiFlow?.endpoints?.length) && { id: "api", label: "API Flow", icon: Route },
    arch.database && { id: "db", label: "Database", icon: Database },
    arch.auth && { id: "auth", label: "Auth", icon: ShieldCheck },
    arch.decisions?.length && { id: "why", label: "Decisions", icon: Lightbulb },
  ].filter(Boolean);
  const [tab, setTab] = useState(tabs[0]?.id);

  // Esc se band, peeche ka page scroll na ho, close button pe focus
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={`${project.title} architecture`}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-[fadeIn_.2s_ease]" onClick={onClose} />
      <div className="relative flex h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-t-3xl glass-strong shadow-2xl sm:h-[88dvh] sm:rounded-3xl animate-[fadeIn_.25s_ease]">
        {/* Header */}
        <div className="flex items-start gap-4 border-b border-border px-5 py-4 sm:px-8 sm:py-5">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Under the hood</p>
            <h3 className="mt-1 truncate text-xl font-bold text-foreground sm:text-2xl">{project.title}</h3>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-surface hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="terminal-scroll flex gap-1 overflow-x-auto border-b border-border px-3 sm:px-6" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`relative flex shrink-0 items-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${tab === t.id ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
              {tab === t.id && <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary" />}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="terminal-scroll flex-1 overflow-y-auto px-5 py-6 sm:px-8 sm:py-8" role="tabpanel">
          {tab === "arch" && <ArchitectureTab arch={arch} />}
          {tab === "api" && <ApiTab api={arch.apiFlow} />}
          {tab === "db" && <DatabaseTab db={arch.database} />}
          {tab === "auth" && <AuthTab auth={arch.auth} />}
          {tab === "why" && <DecisionsTab decisions={arch.decisions} />}
        </div>
      </div>
    </div>
  );
}
