/**
 * ============================================================
 *  admin/pages/Login.jsx — Admin login page
 * ============================================================
 *  Email + password → POST /api/auth/login → token milta hai
 *  → localStorage me save → onLogin() se AdminApp ko batao.
 *  Pehla admin account server/.env ke ADMIN_EMAIL / ADMIN_PASSWORD se banta hai.
 * ============================================================
 */
import { useState } from "react";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { api, setToken } from "@/api/client";

export default function Login({ onLogin, notice = "" }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [forgot, setForgot] = useState(false); // true = "password bhool gaye" wala form

  // Forgot form dikhana hai to wahi render karo (login form ki jagah)
  if (forgot) return <ForgotForm initialEmail={form.email} onBack={() => setForgot(false)} />;

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await api("/api/auth/login", { method: "POST", body: form });
      setToken(res.token); // Agli requests me apne aap lagega
      onLogin(res.email);
    } catch (err) {
      // "Failed to fetch" = backend chal hi nahi raha
      setError(err.message === "Failed to fetch" ? "Server se connect nahi ho paaya. Kya backend chal raha hai?" : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-grid opacity-50" />
      <div className="absolute -left-20 top-20 h-80 w-80 rounded-full bg-primary/20 blur-[100px]" />
      <div className="absolute -right-20 bottom-20 h-80 w-80 rounded-full bg-highlight/15 blur-[100px]" />

      <form onSubmit={submit} className="relative w-full max-w-md space-y-5 rounded-3xl glass p-8 glow-border animate-fade-in">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold">Admin Login</h1>
          <p className="mt-1 text-sm text-muted-foreground">Portfolio ka content manage karne ke liye login karein</p>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Email</span>
          <input type="email" required autoComplete="username" className="input"
            value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>

        {notice && <p className="rounded-lg bg-primary/10 px-3 py-2 text-sm text-primary">{notice}</p>}

        <label className="block">
          <span className="mb-1.5 flex items-center justify-between text-sm font-medium">
            Password
            {/* Password bhool gaye → email pe reset link */}
            <button type="button" onClick={() => setForgot(true)} className="text-xs font-normal text-primary hover:underline">
              Forgot password?
            </button>
          </span>
          <div className="relative">
            <input type={showPw ? "text" : "password"} required autoComplete="current-password" className="input pr-11"
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            {/* Password dikhao/chhupao */}
            <button type="button" onClick={() => setShowPw((s) => !s)} aria-label="Toggle password visibility"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </label>

        {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-500">{error}</p>}

        <button type="submit" disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 font-medium text-primary-foreground transition hover:brightness-110 disabled:opacity-60">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? "Logging in..." : "Login"}
        </button>

        <a href="/" className="block text-center text-sm text-muted-foreground hover:text-primary">← Back to website</a>
      </form>
    </div>
  );
}

// Login/forgot/reset teeno ka same background + card (design ek jaisa rahe)
export function AuthShell({ icon: Icon = Lock, title, subtitle, children, onSubmit }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      <div className="absolute inset-0 bg-grid opacity-50" />
      <div className="absolute -left-20 top-20 h-80 w-80 rounded-full bg-primary/20 blur-[100px]" />
      <div className="absolute -right-20 bottom-20 h-80 w-80 rounded-full bg-highlight/15 blur-[100px]" />
      <form onSubmit={onSubmit} className="relative w-full max-w-md space-y-5 rounded-3xl glass p-8 glow-border animate-fade-in">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Icon className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        </div>
        {children}
      </form>
    </div>
  );
}

/** "Forgot password?" → admin email daalo → server reset link email karta hai */
function ForgotForm({ initialEmail, onBack }) {
  const [email, setEmail] = useState(initialEmail);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState("");
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      // Server hamesha same message deta hai (email sahi ho ya galat) — security ke liye
      const res = await api("/api/auth/forgot", { method: "POST", body: { email } });
      setSent(res.message);
    } catch (err) {
      setError(err.message === "Failed to fetch" ? "Server se connect nahi ho paaya." : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell icon={Mail} title="Forgot password" subtitle="Admin email daalo — reset link email pe aayega (30 minute tak valid)" onSubmit={submit}>
      {sent ? (
        <p className="rounded-lg bg-primary/10 px-3 py-3 text-sm text-primary">{sent} Inbox (aur spam folder) check karo.</p>
      ) : (
        <>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Admin email</span>
            <input type="email" required autoComplete="username" className="input" autoFocus
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-500">{error}</p>}
          <button type="submit" disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 font-medium text-primary-foreground transition hover:brightness-110 disabled:opacity-60">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Sending..." : "Send reset link"}
          </button>
        </>
      )}
      <button type="button" onClick={onBack} className="block w-full text-center text-sm text-muted-foreground hover:text-primary">
        ← Back to login
      </button>
    </AuthShell>
  );
}
