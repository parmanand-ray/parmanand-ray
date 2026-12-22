/**
 * ============================================================
 *  admin/pages/ResetPassword.jsx — Email wale link se naya password
 * ============================================================
 *  Link: /admin/reset-password?token=...  →  naya password + confirm
 *  → POST /api/auth/reset → safal hua to login page (success message ke saath).
 * ============================================================
 */
import { useState } from "react";
import { Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";
import { api } from "@/api/client";
import { AuthShell } from "./Login";

export default function ResetPassword({ onDone }) {
  // URL se token nikaalo
  const [token] = useState(() => new URLSearchParams(window.location.search).get("token") || "");
  const [form, setForm] = useState({ password: "", confirm: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(token ? "" : "This reset link is incomplete. Please request a new one.");

  const submit = async (e) => {
    e.preventDefault();
    // Server pe bhejne se pehle hi basic check
    if (form.password.length < 8) return setError("Password must be at least 8 characters");
    if (form.password !== form.confirm) return setError("Passwords don't match");
    setLoading(true);
    setError("");
    try {
      const res = await api("/api/auth/reset", { method: "POST", body: { token, password: form.password } });
      onDone(res.message); // login page pe "Password updated" dikhega
    } catch (err) {
      setError(err.message === "Failed to fetch" ? "Couldn't reach the server. Please try again." : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell icon={KeyRound} title="Set a new password" subtitle="Choose a new password (at least 8 characters)" onSubmit={submit}>
      {["password", "confirm"].map((field) => (
        <label key={field} className="block">
          <span className="mb-1.5 block text-sm font-medium">{field === "password" ? "New password" : "Confirm password"}</span>
          <div className="relative">
            <input type={showPw ? "text" : "password"} required minLength={8} autoComplete="new-password" className="input pr-11"
              value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} disabled={!token} />
            {field === "password" && (
              <button type="button" onClick={() => setShowPw((s) => !s)} aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            )}
          </div>
        </label>
      ))}

      {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-500">{error}</p>}

      <button type="submit" disabled={loading || !token}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 font-medium text-primary-foreground transition hover:brightness-110 disabled:opacity-60">
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {loading ? "Saving..." : "Update password"}
      </button>

      {/* Link expire ho gaya ho to wapas login → "Forgot password?" se naya link */}
      <button type="button" onClick={() => onDone("")} className="block w-full text-center text-sm text-muted-foreground hover:text-primary">
        ← Back to login
      </button>
    </AuthShell>
  );
}
