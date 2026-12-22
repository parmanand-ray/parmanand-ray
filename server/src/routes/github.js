/**
 * ============================================================
 *  routes/github.js — GitHub activity (PUBLIC)
 * ============================================================
 *  GET /api/github → profile stats, repos, stars, languages,
 *                    recent commits aur contribution graph ek saath
 *
 *  Kyun backend se? Browser se seedha GitHub API call karte to:
 *   - har visitor ki apni 60 requests/ghanta ki limit jaldi khatam hoti
 *   - token (agar ho) frontend me chhupa nahi sakte
 *  Isliye server data laata hai aur 30 minute ke liye RAM me CACHE kar leta hai.
 *  Matlab 1000 visitors aayein, GitHub ko phir bhi ghante me ~2 baar hi call jaata hai.
 *
 *  Username kahan se aata hai?
 *   1) .env me GITHUB_USERNAME ho to wo
 *   2) warna Profile → socials me "github" wale link se (admin panel se badal sakte ho)
 *
 *  GITHUB_TOKEN (optional, .env me):
 *   - Hai → contribution graph aur languages GitHub ke official GraphQL API se
 *   - Nahi → contribution graph ek free public service (jogruber) se,
 *            languages top repos ki /languages API se
 * ============================================================
 */
import { Router } from "express";
import Profile from "../models/Profile.js";

const router = Router();
const GH = "https://api.github.com";
const CACHE_MS = 30 * 60 * 1000; // 30 minute (poora data mila)
const PARTIAL_CACHE_MS = 5 * 60 * 1000; // kuch hissa fail hua (rate limit) → 5 min baad dobara try
const cache = new Map(); // username → { at, data }
// GitHub fail hua (jaise rate limit) to 2 minute tak dobara try mat karo —
// warna har visitor ki request bachi-khuchi limit bhi kha jaati
const FAIL_BACKOFF_MS = 2 * 60 * 1000;
let lastFailAt = 0;

// GitHub ko har request me ye headers chahiye (User-Agent zaroori hai)
const ghHeaders = () => ({
  Accept: "application/vnd.github+json",
  "User-Agent": "portfolio-server",
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
});

// Chhota helper: GET karo, JSON lo, error pe saaf message ke saath throw
async function getJSON(url, headers = ghHeaders()) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(10000) }); // 10 sec max
  if (!res.ok) throw new Error(`${url} → ${res.status}`);
  return res.json();
}

// "https://github.com/parmanand-ray/" → "parmanand-ray"
async function resolveUsername() {
  if (process.env.GITHUB_USERNAME) return process.env.GITHUB_USERNAME.trim();
  const profile = await Profile.findOne().lean();
  const url = profile?.socials?.find((s) => s.platform === "github")?.url || "";
  return url.match(/github\.com\/([A-Za-z0-9-]+)/i)?.[1] || null;
}

// Contribution count → 0..4 level (graph ke rang ki gehraai)
// GraphQL sirf count deta hai, to hum saal ke max ke hisaab se 4 hisson me baant dete hain
const toLevel = (count, max) => (count === 0 ? 0 : Math.min(4, Math.ceil((count / max) * 4)));

/** Contribution graph — pichhle ~1 saal ke har din ka count */
async function getContributions(username) {
  // (a) Token hai → GitHub GraphQL (official, sabse sahi)
  if (process.env.GITHUB_TOKEN) {
    const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{
      totalContributions weeks{contributionDays{date contributionCount}}}}}}`;
    const res = await fetch(`${GH}/graphql`, {
      method: "POST",
      headers: { ...ghHeaders(), "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { login: username } }),
      signal: AbortSignal.timeout(10000),
    });
    const json = await res.json();
    const cal = json?.data?.user?.contributionsCollection?.contributionCalendar;
    if (cal) {
      const days = cal.weeks.flatMap((w) => w.contributionDays);
      const max = Math.max(1, ...days.map((d) => d.contributionCount));
      return {
        total: cal.totalContributions,
        days: days.map((d) => ({ date: d.date, count: d.contributionCount, level: toLevel(d.contributionCount, max) })),
      };
    }
  }
  // (b) Token nahi → free public API (GitHub ke public profile page se data nikalti hai)
  const json = await getJSON(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`, {
    "User-Agent": "portfolio-server",
  });
  return {
    total: json?.total?.lastYear ?? json.contributions.reduce((s, d) => s + d.count, 0),
    days: json.contributions.map((d) => ({ date: d.date, count: d.count, level: d.level })),
  };
}

/** Saari GitHub info ek object me */
async function buildGithubData(username) {
  const [user, allRepos] = await Promise.all([
    getJSON(`${GH}/users/${username}`),
    getJSON(`${GH}/users/${username}/repos?per_page=100&sort=pushed`),
  ]);

  // Fork kiye hue repos aapke apne kaam nahi — unhe stats se bahar rakho
  const repos = allRepos.filter((r) => !r.fork && !r.archived);
  const totalStars = repos.reduce((s, r) => s + r.stargazers_count, 0);

  // Koi chhoti request fail hui (jaise rate limit) to yaad rakho — tab cache chhota rakhenge
  let partial = false;

  // ---- Languages: top 6 recent repos ki bytes jodkar % nikalo ----
  // (Bina token GitHub 60 requests/ghanta deta hai — isliye har cheez kam requests me)
  const langBytes = {};
  const langResults = await Promise.allSettled(
    repos.slice(0, 6).map((r) => getJSON(`${GH}/repos/${r.full_name}/languages`)),
  );
  langResults.forEach((r) => {
    if (r.status !== "fulfilled") return (partial = true);
    for (const [lang, bytes] of Object.entries(r.value)) langBytes[lang] = (langBytes[lang] || 0) + bytes;
  });
  // /languages fail hua to repo ki primary language gin lo (fallback)
  if (Object.keys(langBytes).length === 0) {
    repos.forEach((r) => r.language && (langBytes[r.language] = (langBytes[r.language] || 0) + 1));
  }
  const langTotal = Object.values(langBytes).reduce((a, b) => a + b, 0) || 1;
  let languages = Object.entries(langBytes)
    .map(([name, v]) => ({ name, percent: (v / langTotal) * 100 }))
    .sort((a, b) => b.percent - a.percent);
  // 6 se zyada hon to baaki sab "Other" me (chart saaf rahe)
  if (languages.length > 6) {
    const other = languages.slice(5).reduce((s, l) => s + l.percent, 0);
    languages = [...languages.slice(0, 5), { name: "Other", percent: other }];
  }
  languages = languages.map((l) => ({ ...l, percent: Math.round(l.percent * 10) / 10 }));

  // ---- Recent commits: sabse recent 3 repos se aapke commits ----
  const commitResults = await Promise.allSettled(
    repos.slice(0, 3).map((r) =>
      getJSON(`${GH}/repos/${r.full_name}/commits?per_page=3&author=${username}`).then((list) =>
        list.map((c) => ({
          repo: r.name,
          message: c.commit.message.split("\n")[0].slice(0, 120), // sirf pehli line
          date: c.commit.author?.date,
          url: c.html_url,
          sha: c.sha.slice(0, 7),
        })),
      ),
    ),
  );
  if (commitResults.some((r) => r.status !== "fulfilled")) partial = true;
  const recentCommits = commitResults
    .flatMap((r) => (r.status === "fulfilled" ? r.value : []))
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6);

  // ---- Top repos: pehle stars, phir jo recently update hua ----
  const topRepos = [...repos]
    .sort((a, b) => b.stargazers_count - a.stargazers_count || new Date(b.pushed_at) - new Date(a.pushed_at))
    .slice(0, 6)
    .map((r) => ({
      name: r.name,
      description: r.description,
      url: r.html_url,
      language: r.language,
      stars: r.stargazers_count,
      forks: r.forks_count,
      pushedAt: r.pushed_at,
    }));

  // Contribution graph fail ho jaye to baaki section phir bhi dikhe
  const contributions = await getContributions(username).catch((err) => {
    console.warn("⚠️  GitHub contributions nahi mile:", err.message);
    partial = true;
    return null;
  });

  return {
    username,
    profileUrl: user.html_url,
    avatar: user.avatar_url,
    name: user.name,
    bio: user.bio,
    publicRepos: user.public_repos,
    followers: user.followers,
    following: user.following,
    totalStars,
    languages,
    recentCommits,
    topRepos,
    contributions,
    partial,
    updatedAt: new Date().toISOString(),
  };
}

router.get("/", async (req, res) => {
  const username = await resolveUsername();
  if (!username) return res.status(404).json({ message: "GitHub username is not configured (add a GitHub link in socials)" });

  const hit = cache.get(username);
  if (hit && Date.now() - hit.at < (hit.data.partial ? PARTIAL_CACHE_MS : CACHE_MS)) {
    res.set("Cache-Control", "public, max-age=600");
    return res.json(hit.data);
  }

  if (Date.now() - lastFailAt < FAIL_BACKOFF_MS) {
    if (hit) return res.json(hit.data);
    return res.status(503).json({ message: "Couldn't load GitHub data right now. Please try again later." });
  }

  try {
    let data = await buildGithubData(username);
    // Is baar kuch hissa fail hua aur pehle ka poora data hai → wo hisse purane data se bhar do
    // (warna rate limit ke waqt "No commits" / galat languages dikhte)
    if (data.partial && hit && !hit.data.partial) {
      data = {
        ...data,
        languages: hit.data.languages,
        recentCommits: data.recentCommits.length ? data.recentCommits : hit.data.recentCommits,
        contributions: data.contributions || hit.data.contributions,
      };
    }
    cache.set(username, { at: Date.now(), data });
    res.set("Cache-Control", "public, max-age=600");
    res.json(data);
  } catch (err) {
    // GitHub down / rate limit → purana (stale) data ho to wahi do, site toote nahi
    console.warn("⚠️  GitHub API error:", err.message);
    lastFailAt = Date.now();
    if (hit) return res.json(hit.data);
    res.status(502).json({ message: "Couldn't load GitHub data right now. Please try again later." });
  }
});

export default router;
