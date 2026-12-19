/**
 * ============================================================
 *  GithubActivity.jsx — NAYA section: live GitHub activity
 * ============================================================
 *  Data backend ke `/api/github` se aata hai (wo GitHub API ko call karke
 *  30 minute cache karta hai). Is section me:
 *   1) Stat cards     → repos, total stars, followers, saal bhar ke contributions
 *   2) Contribution graph → GitHub jaisa har din ka chhota box (rang = kitna kaam)
 *   3) Most-used languages → bars (% ke saath)
 *   4) Top repositories + Recent commits
 *
 *  Backend band ho / GitHub down ho → section ek chhota "GitHub pe dekho" card dikhata hai.
 *  Username admin panel → Profile → Socials ke "github" link se apne aap aata hai.
 * ============================================================
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { BookMarked, GitCommitHorizontal, GitFork, Star, Users, Flame, ArrowUpRight } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import SectionHeader from "@/components/SectionHeader";
import Reveal from "@/components/Reveal";
import { api } from "@/api/client";
import { usePortfolio } from "@/context/PortfolioContext";

// "2026-12-01T10:00:00Z" → "18 days ago" (browser ka built-in formatter)
const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
function timeAgo(date) {
  const diff = (new Date(date) - Date.now()) / 1000; // seconds (past = negative)
  const units = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [unit, sec] of units) if (Math.abs(diff) >= sec) return rtf.format(Math.round(diff / sec), unit);
  return "just now";
}

const fmtDate = (d) => new Date(d).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" });

// Graph ke box ka rang: 0 = khaali, 4 = sabse zyada kaam (ek hi rang, halka → gehra)
const LEVEL_CLASS = ["bg-border/70", "bg-primary/30", "bg-primary/55", "bg-primary/80", "bg-primary"];

/* ---------------- 1) Stat card ---------------- */
function Stat({ icon: Icon, label, value, delay }) {
  return (
    <Reveal delay={delay}>
      <div className="glass rounded-2xl p-5 card-hover">
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </div>
        <div className="text-3xl font-bold tabular-nums text-foreground">{value}</div>
        <div className="mt-1 text-sm text-muted-foreground">{label}</div>
      </div>
    </Reveal>
  );
}

/* ---------------- 2) Contribution graph ---------------- */
function ContributionGraph({ contributions }) {
  const scrollRef = useRef(null);
  const [hover, setHover] = useState(null); // jis din pe mouse hai

  // Din ki list → hafton (columns) me. Pehla column Sunday se shuru ho isliye shuru me khaali box
  const { weeks, months } = useMemo(() => {
    const days = contributions.days;
    const pad = new Date(days[0].date).getUTCDay(); // 0 = Sunday
    const cells = [...Array(pad).fill(null), ...days];
    const weeks = [];
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
    // Mahine ka label us hafte ke upar jisme mahine ki pehli tareekh aaye
    const months = weeks.map((w, i) => {
      const firstOfMonth = w.find((d) => d && d.date.endsWith("-01"));
      if (!firstOfMonth || i > weeks.length - 2) return "";
      return new Date(firstOfMonth.date).toLocaleDateString("en", { month: "short", timeZone: "UTC" });
    });
    return { weeks, months };
  }, [contributions]);

  // Mobile pe graph scroll hota hai — shuru me sabse naya (right side) dikhao
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [weeks]);

  return (
    <div className="glass h-full rounded-3xl p-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold">Contribution graph</h3>
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{contributions.total}</span> contributions in the last year
          </p>
        </div>
        {/* Hover kiye din ki detail (tooltip ki jagah — touch pe bhi chalta hai) */}
        <p className="min-h-5 text-sm text-muted-foreground" aria-live="polite">
          {hover ? (
            <>
              <span className="font-semibold text-foreground">
                {hover.count} contribution{hover.count === 1 ? "" : "s"}
              </span>{" "}
              on {fmtDate(hover.date)}
            </>
          ) : (
            "Hover or tap a day"
          )}
        </p>
      </div>

      <div className="flex gap-1">
        {/* Din ke naam (Mon / Wed / Fri) — scroll area ke BAHAR, taaki kabhi na katein */}
        <div className="flex shrink-0 flex-col gap-[3px] pt-[21px] text-[10px] leading-[11px] text-muted-foreground">
          {["", "Mon", "", "Wed", "", "Fri", ""].map((d, i) => (
            <span key={i} className="h-[11px] pr-1">
              {d}
            </span>
          ))}
        </div>
      <div ref={scrollRef} className="terminal-scroll min-w-0 flex-1 overflow-x-auto pb-2">
        <div className="inline-flex min-w-full flex-col gap-1.5">
          {/* Mahino ke naam */}
          <div className="flex h-[15px] gap-[3px] text-[10px] text-muted-foreground">
            {months.map((m, i) => (
              <span key={i} className="w-[11px] shrink-0 overflow-visible whitespace-nowrap">
                {m}
              </span>
            ))}
          </div>
          <div className="flex gap-[3px]">
            {weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-[3px]">
                {week.map((day, di) =>
                  day ? (
                    <button
                      key={day.date}
                      type="button"
                      aria-label={`${day.count} contributions on ${fmtDate(day.date)}`}
                      onMouseEnter={() => setHover(day)}
                      onFocus={() => setHover(day)}
                      onClick={() => setHover(day)}
                      className={`h-[11px] w-[11px] rounded-[3px] transition-transform hover:scale-125 focus-visible:outline-2 focus-visible:outline-primary ${LEVEL_CLASS[day.level] || LEVEL_CLASS[0]} ${hover?.date === day.date ? "ring-2 ring-foreground/60" : ""}`}
                    />
                  ) : (
                    <span key={`pad-${di}`} className="h-[11px] w-[11px]" />
                  ),
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      </div>

      {/* Legend */}
      <div className="mt-3 flex items-center justify-end gap-1.5 text-xs text-muted-foreground">
        Less
        {LEVEL_CLASS.map((c, i) => (
          <span key={i} className={`h-[11px] w-[11px] rounded-[3px] ${c}`} />
        ))}
        More
      </div>
    </div>
  );
}

/* ---------------- 3) Languages ---------------- */
function Languages({ languages }) {
  return (
    <div className="glass h-full rounded-3xl p-6">
      <h3 className="text-lg font-semibold">Most-used languages</h3>
      <p className="mb-5 text-sm text-muted-foreground">By code size across recent repositories</p>
      <ul className="space-y-4">
        {languages.map((l) => (
          <li key={l.name}>
            <div className="mb-1.5 flex justify-between text-sm">
              <span className="font-medium text-foreground">{l.name}</span>
              <span className="tabular-nums text-muted-foreground">{l.percent}%</span>
            </div>
            {/* Bar: ek hi rang (primary); "Other" halka grey */}
            <div className="h-2 overflow-hidden rounded-full bg-border/60" title={`${l.name}: ${l.percent}%`}>
              <div
                className={`h-full rounded-full transition-[width] duration-1000 ${l.name === "Other" ? "bg-muted-foreground/50" : "bg-primary"}`}
                style={{ width: `${Math.max(l.percent, 1.5)}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------------- 4a) Repo card ---------------- */
function RepoCard({ repo }) {
  return (
    <a
      href={repo.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col rounded-2xl border border-border bg-surface/60 p-5 transition-colors hover:border-primary/50"
    >
      <div className="mb-2 flex items-center gap-2">
        <BookMarked className="h-4 w-4 shrink-0 text-primary" />
        <span className="truncate font-semibold text-foreground group-hover:text-primary">{repo.name}</span>
        <ArrowUpRight className="ml-auto h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
      </div>
      <p className="mb-4 line-clamp-2 flex-1 text-sm text-muted-foreground">{repo.description || "No description yet."}</p>
      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        {repo.language && (
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-primary" />
            {repo.language}
          </span>
        )}
        <span className="flex items-center gap-1">
          <Star className="h-3.5 w-3.5" /> {repo.stars}
        </span>
        <span className="flex items-center gap-1">
          <GitFork className="h-3.5 w-3.5" /> {repo.forks}
        </span>
        <span className="ml-auto">{timeAgo(repo.pushedAt)}</span>
      </div>
    </a>
  );
}

/* ---------------- 4b) Recent commits ---------------- */
function Commits({ commits }) {
  return (
    <div className="glass h-full rounded-3xl p-6">
      <h3 className="mb-5 text-lg font-semibold">Recent commits</h3>
      {commits.length === 0 ? (
        <p className="text-sm text-muted-foreground">No recent public commits.</p>
      ) : (
        <ol className="relative space-y-5 border-l border-border pl-5">
          {commits.map((c) => (
            <li key={c.url} className="relative">
              <span className="absolute -left-[27px] top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-primary bg-background" />
              <a href={c.url} target="_blank" rel="noopener noreferrer" className="group block">
                <p className="line-clamp-2 text-sm text-foreground group-hover:text-primary">{c.message}</p>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 font-mono text-xs text-muted-foreground">
                  <span className="text-primary">{c.repo}</span>
                  <span>·</span>
                  <span>{c.sha}</span>
                  <span>·</span>
                  <span className="font-sans">{timeAgo(c.date)}</span>
                </p>
              </a>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/* ---------------- Loading skeleton ---------------- */
const Skeleton = ({ className }) => <div className={`animate-pulse rounded-3xl bg-border/50 ${className}`} />;

/* ================= Main section ================= */
const GithubActivity = () => {
  const { profile } = usePortfolio();
  const [gh, setGh] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | error

  useEffect(() => {
    const controller = new AbortController();
    api("/api/github", { signal: controller.signal })
      .then((data) => {
        setGh(data);
        setStatus("ready");
      })
      .catch((err) => err.name !== "AbortError" && setStatus("error"));
    return () => controller.abort();
  }, []);

  const githubUrl = gh?.profileUrl || profile.socials.find((s) => s.platform === "github")?.url;

  return (
    <section id="github" className="relative overflow-hidden py-24 md:py-28">
      <div className="absolute right-0 top-1/3 h-96 w-96 rounded-full bg-highlight/5 blur-3xl" />
      <div className="container relative z-10 mx-auto px-6">
        <SectionHeader
          eyebrow="Open Source"
          title="GitHub"
          highlight="activity."
          description="Live from my GitHub — what I've been building, committing and shipping lately."
        />

        {status === "loading" && (
          <div className="space-y-6" aria-label="Loading GitHub activity">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              <Skeleton className="h-56 lg:col-span-2" />
              <Skeleton className="h-56" />
            </div>
          </div>
        )}

        {status === "error" && (
          <Reveal className="mx-auto max-w-xl">
            <div className="glass rounded-3xl p-8 text-center">
              <FaGithub className="mx-auto mb-4 h-10 w-10 text-foreground" />
              <p className="mb-5 text-muted-foreground">GitHub activity couldn't be loaded right now.</p>
              {githubUrl && (
                <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
                  View my GitHub profile →
                </a>
              )}
            </div>
          </Reveal>
        )}

        {status === "ready" && gh && (
          <div className="space-y-6">
            {/* 1) Stats */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <Stat icon={BookMarked} label="Public repositories" value={gh.publicRepos} delay={0} />
              <Stat icon={Star} label="Total stars" value={gh.totalStars} delay={80} />
              <Stat icon={Users} label="Followers" value={gh.followers} delay={160} />
              <Stat icon={Flame} label="Contributions (1 yr)" value={gh.contributions?.total ?? "—"} delay={240} />
            </div>

            {/* 2) Graph + 3) Languages */}
            <div className="grid gap-6 lg:grid-cols-3">
              {gh.contributions?.days?.length > 0 && (
                <Reveal className="min-w-0 lg:col-span-2">
                  <ContributionGraph contributions={gh.contributions} />
                </Reveal>
              )}
              {gh.languages.length > 0 && (
                <Reveal delay={100} className={gh.contributions?.days?.length ? "" : "lg:col-span-3"}>
                  <Languages languages={gh.languages} />
                </Reveal>
              )}
            </div>

            {/* 4) Repos + commits */}
            <div className="grid gap-6 lg:grid-cols-3">
              <Reveal className="lg:col-span-2">
                <div className="glass h-full rounded-3xl p-6">
                  <h3 className="mb-5 text-lg font-semibold">Top repositories</h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {gh.topRepos.map((r) => (
                      <RepoCard key={r.name} repo={r} />
                    ))}
                  </div>
                </div>
              </Reveal>
              <Reveal delay={100}>
                <Commits commits={gh.recentCommits} />
              </Reveal>
            </div>

            <Reveal className="flex flex-wrap items-center justify-center gap-3 pt-2 text-sm text-muted-foreground">
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <FaGithub className="h-4 w-4" /> @{gh.username} on GitHub
              </a>
              <span className="inline-flex items-center gap-1.5">
                <GitCommitHorizontal className="h-4 w-4" /> updated {timeAgo(gh.updatedAt)}
              </span>
            </Reveal>
          </div>
        )}
      </div>
    </section>
  );
};

export default GithubActivity;
