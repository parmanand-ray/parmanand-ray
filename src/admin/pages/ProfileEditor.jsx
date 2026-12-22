/**
 * ============================================================
 *  admin/pages/ProfileEditor.jsx — Profile (naam, hero, about, contact...)
 * ============================================================
 *  Profile ek hi document hai, isliye yahan list nahi — seedha form.
 *  Fields resources.js ke `profileFields` se aate hain aur `section`
 *  ke hisaab se alag-alag cards me group hote hain.
 *  Database me profile nahi mila to default data se form bhar jaata hai.
 * ============================================================
 */
import { useEffect, useMemo, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { api } from "@/api/client";
import { defaultProfile } from "@/data/defaultData";
import FieldInput from "../components/FieldInput";
import { useToast } from "../components/Toast";
import { profileFields } from "../resources";

export default function ProfileEditor() {
  const toast = useToast();
  const [profile, setProfile] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api("/api/profile")
      .then((p) => setProfile(p || { ...defaultProfile })) // DB khali → default
      .catch((e) => toast(e.message, "error"));
  }, [toast]);

  // Fields ko section ke hisaab se group karo: { "Basic Info": [...], ... }
  const sections = useMemo(
    () =>
      profileFields.reduce((acc, f) => {
        (acc[f.section] ||= []).push(f);
        return acc;
      }, {}),
    [],
  );

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const saved = await api("/api/profile", { method: "PUT", body: profile });
      setProfile(saved);
      toast("Profile saved — it will show on the website within a minute");
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  if (!profile) return <p className="text-muted-foreground">Loading…</p>;

  return (
    <form onSubmit={save} className="mx-auto max-w-4xl space-y-6 pb-24">
      {Object.entries(sections).map(([title, fields]) => (
        <section key={title} className="rounded-2xl border border-border bg-card p-6">
          <h3 className="mb-5 text-lg font-semibold">{title}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((field) => (
              <div key={field.name} className={field.half ? "" : "sm:col-span-2"}>
                <FieldInput field={field} value={profile[field.name]}
                  onChange={(v) => setProfile((p) => ({ ...p, [field.name]: v }))} />
              </div>
            ))}
          </div>
        </section>
      ))}

      {/* Neeche chipka hua Save button (scroll karte waqt bhi dikhe) */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-border glass-strong px-4 py-3 lg:left-64">
        <div className="mx-auto flex max-w-4xl justify-end">
          <button type="submit" disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 font-medium text-primary-foreground shadow-lg shadow-primary/25 hover:brightness-110 disabled:opacity-60">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save changes
          </button>
        </div>
      </div>
    </form>
  );
}
