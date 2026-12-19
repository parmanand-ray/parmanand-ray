/**
 * ============================================================
 *  admin/pages/Dashboard.jsx — Admin ka home page
 * ============================================================
 *  Upar stats cards (kitne projects, skills, messages...),
 *  neeche latest 5 messages. Card pe click → us page pe jao.
 * ============================================================
 */
import { useEffect, useState } from "react";
import { Briefcase, FolderKanban, Mail, MessageSquareQuote, Wrench } from "lucide-react";
import { api } from "@/api/client";

export default function Dashboard({ navigate }) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/stats").then(setStats).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-red-500">{error}</p>;
  if (!stats) return <p className="text-muted-foreground">Loading…</p>;

  const cards = [
    { label: "Projects", value: stats.projects, icon: FolderKanban, page: "projects" },
    { label: "Skills", value: stats.skills, icon: Wrench, page: "skills" },
    { label: "Experience", value: stats.experiences, icon: Briefcase, page: "experiences" },
    { label: "Testimonials", value: stats.testimonials, icon: MessageSquareQuote, page: "testimonials" },
    { label: "Unread messages", value: stats.unread, icon: Mail, page: "messages", accent: stats.unread > 0 },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold">Welcome back 👋</h2>
        <p className="text-muted-foreground">Yahan se apne portfolio ka saara content manage karo.</p>
      </div>

      {/* Stats cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((c) => (
          <button key={c.label} onClick={() => navigate(c.page)}
            className="rounded-2xl border border-border bg-card p-5 text-left transition hover:-translate-y-1 hover:border-primary/50">
            <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${c.accent ? "bg-red-500/10 text-red-500" : "bg-primary/10 text-primary"}`}>
              <c.icon className="h-5 w-5" />
            </div>
            <div className="font-display text-3xl font-bold">{c.value}</div>
            <div className="text-sm text-muted-foreground">{c.label}</div>
          </button>
        ))}
      </div>

      {/* Recent messages */}
      <div className="rounded-2xl border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h3 className="font-semibold">Recent messages</h3>
          <button onClick={() => navigate("messages")} className="text-sm text-primary hover:underline">View all</button>
        </div>
        {stats.recentMessages.length === 0 ? (
          <p className="px-6 py-8 text-center text-sm text-muted-foreground">Abhi tak koi message nahi aaya.</p>
        ) : (
          <ul className="divide-y divide-border">
            {stats.recentMessages.map((m) => (
              <li key={m._id} className="flex items-start gap-4 px-6 py-4">
                {/* Unread ho to neela dot */}
                <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${m.read ? "bg-transparent" : "bg-primary"}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-medium">{m.name}</span>
                    <span className="text-xs text-muted-foreground">{new Date(m.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="truncate text-sm text-muted-foreground">
                    <span className="text-foreground">{m.subject}</span> — {m.message}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
