/**
 * ============================================================
 *  admin/pages/Settings.jsx — Password change + theme preview
 * ============================================================
 *  - Password badalne ke liye purana password zaroori (security)
 *  - Mode (dark/light) + accent color cards: is browser me turant badlo.
 *    (Visitors ki DEFAULT theme/mode "Profile & Content → Appearance" se set hoti hai)
 * ============================================================
 */
import { useState } from "react";
import { Check, KeyRound, Loader2, Moon, Sun } from "lucide-react";
import { api } from "@/api/client";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "../components/Toast";

export default function Settings({ email }) {
  const toast = useToast();
  const { theme, setTheme, themes, mode, setMode } = useTheme();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [saving, setSaving] = useState(false);

  const changePassword = async (e) => {
    e.preventDefault();
    // Dono naye password same hone chahiye
    if (form.newPassword !== form.confirm) return toast("New passwords don't match", "error");
    setSaving(true);
    try {
      await api("/api/auth/password", {
        method: "PUT",
        body: { currentPassword: form.currentPassword, newPassword: form.newPassword },
      });
      toast("Password updated");
      setForm({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Theme picker */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <h3 className="text-lg font-semibold">Appearance</h3>
        <p className="mb-5 text-sm text-muted-foreground">
          Change the mode and accent color for this browser. To set the default for new visitors, go to “Profile & Content → Appearance”.
        </p>

        {/* Mode: Dark / Light */}
        <div className="mb-5 inline-flex rounded-xl border border-border p-1">
          {[["dark", "Dark", Moon], ["light", "Light", Sun]].map(([id, label, Icon]) => (
            <button key={id} onClick={(e) => setMode(id, { x: e.clientX, y: e.clientY })}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${mode === id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>

        {/* Accent colors */}
        <div className="grid gap-3 sm:grid-cols-4">
          {themes.map((t) => (
            <button key={t.id} onClick={() => setTheme(t.id)}
              className={`relative rounded-xl border p-3 text-left transition ${theme === t.id ? "border-primary ring-2 ring-primary/30" : "border-border hover:border-primary/50"}`}>
              {/* Mini preview */}
              <div className="mb-2 flex h-14 items-end gap-1 rounded-lg p-2" style={{ background: mode === "light" ? "#f6f8fa" : t.dark }}>
                <span className="h-6 w-4 rounded" style={{ background: t.swatch[0] }} />
                <span className="h-4 w-4 rounded" style={{ background: t.swatch[1] }} />
              </div>
              <span className="text-sm font-medium">{t.name}</span>
              {theme === t.id && <Check className="absolute right-2 top-2 h-4 w-4 text-primary" />}
            </button>
          ))}
        </div>
      </section>

      {/* Password change */}
      <form onSubmit={changePassword} className="space-y-4 rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-semibold">Change password</h3>
        </div>
        <p className="text-sm text-muted-foreground">Logged in as {email}</p>
        <input type="password" required placeholder="Current password" autoComplete="current-password" className="input"
          value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <input type="password" required minLength={8} placeholder="New password (min 8)" autoComplete="new-password" className="input"
            value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} />
          <input type="password" required minLength={8} placeholder="Confirm new password" autoComplete="new-password" className="input"
            value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
        </div>
        <button type="submit" disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:brightness-110 disabled:opacity-60">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />} Update password
        </button>
      </form>
    </div>
  );
}
