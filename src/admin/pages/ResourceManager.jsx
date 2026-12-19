/**
 * ============================================================
 *  admin/pages/ResourceManager.jsx — Generic CRUD page
 * ============================================================
 *  Ye ek hi page Projects, Skills, Experience, Education,
 *  Certifications, Testimonials — sab ke liye kaam karta hai.
 *  `resource` config (resources.js) batata hai ki kaunse fields hain.
 *
 *  Features: list + search + filter tabs, Add/Edit (modal form),
 *  Delete (confirm ke saath), ek click me show/hide (visible toggle).
 * ============================================================
 */
import { useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, Loader2, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { api, resolveImage } from "@/api/client";
import FieldInput from "../components/FieldInput";
import { useToast } from "../components/Toast";

// Naye item ke liye khali form — har field ka default value
function emptyItem(fields) {
  return Object.fromEntries(
    fields.map((f) => {
      if (f.default !== undefined) return [f.name, f.default];
      if (["tags", "lines", "paragraphs", "list"].includes(f.type)) return [f.name, []];
      if (f.type === "boolean") return [f.name, false];
      if (f.type === "number") return [f.name, 0];
      return [f.name, ""];
    }),
  );
}

export default function ResourceManager({ resource }) {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState(null); // null = modal band; object = form data
  const [saving, setSaving] = useState(false);

  // Page khulte hi list lao
  useEffect(() => {
    api(resource.endpoint)
      .then(setItems)
      .catch((e) => toast(e.message, "error"))
      .finally(() => setLoading(false));
  }, [resource.endpoint, toast]);

  // Search + filter lagao
  const visibleItems = useMemo(() => {
    const q = search.toLowerCase();
    return items.filter((it) => {
      const matchFilter = filter === "all" || it[resource.filter?.field] === filter;
      const text = `${resource.title(it)} ${resource.subtitle?.(it) || ""}`.toLowerCase();
      return matchFilter && text.includes(q);
    });
  }, [items, search, filter, resource]);

  // Save: _id hai to update (PUT), warna naya (POST)
  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing._id) {
        const updated = await api(`${resource.endpoint}/${editing._id}`, { method: "PUT", body: editing });
        setItems((list) => list.map((it) => (it._id === updated._id ? updated : it)));
      } else {
        const created = await api(resource.endpoint, { method: "POST", body: editing });
        setItems((list) => [...list, created]);
      }
      toast(`${resource.singular} saved`);
      setEditing(null);
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    // Galti se delete na ho — confirm
    if (!window.confirm(`"${resource.title(item)}" delete karna hai? Ye wapas nahi aayega.`)) return;
    try {
      await api(`${resource.endpoint}/${item._id}`, { method: "DELETE" });
      setItems((list) => list.filter((it) => it._id !== item._id));
      toast("Deleted");
    } catch (err) {
      toast(err.message, "error");
    }
  };

  // Ek click me website pe dikhana/chhupana
  const toggleVisible = async (item) => {
    try {
      const updated = await api(`${resource.endpoint}/${item._id}`, {
        method: "PUT",
        body: { visible: item.visible === false },
      });
      setItems((list) => list.map((it) => (it._id === updated._id ? updated : it)));
    } catch (err) {
      toast(err.message, "error");
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar: search + filter + add */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input className="input pl-10" placeholder={`Search ${resource.label.toLowerCase()}...`}
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <button onClick={() => setEditing(emptyItem(resource.fields))}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/20 hover:brightness-110">
          <Plus className="h-4 w-4" /> Add {resource.singular}
        </button>
      </div>

      {/* Filter tabs */}
      {resource.filter && (
        <div className="flex flex-wrap gap-2">
          {["all", ...resource.filter.options].map((opt) => (
            <button key={opt} onClick={() => setFilter(opt)}
              className={`rounded-full px-4 py-1.5 text-sm capitalize ${filter === opt ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:text-foreground"}`}>
              {opt}
            </button>
          ))}
        </div>
      )}

      {/* List */}
      {loading ? (
        <p className="text-muted-foreground">Loading…</p>
      ) : visibleItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
          Koi {resource.singular.toLowerCase()} nahi mila.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <ul className="divide-y divide-border">
            {visibleItems.map((item) => (
              <li key={item._id} className={`flex items-center gap-4 px-4 py-3 sm:px-6 ${item.visible === false ? "opacity-50" : ""}`}>
                {/* Image thumbnail (agar resource me image hai) */}
                {resource.image && (
                  <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-surface">
                    {resource.image(item) && <img src={resolveImage(resource.image(item))} alt="" className="h-full w-full object-cover" />}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{resource.title(item)}</div>
                  {resource.subtitle && <div className="truncate text-sm text-muted-foreground">{resource.subtitle(item)}</div>}
                </div>
                <span className="hidden text-xs text-muted-foreground sm:block">#{item.order ?? 0}</span>
                {/* Actions */}
                <div className="flex shrink-0 gap-1">
                  <button onClick={() => toggleVisible(item)} title={item.visible === false ? "Show on website" : "Hide from website"}
                    className="rounded-lg p-2 text-muted-foreground hover:bg-surface hover:text-foreground">
                    {item.visible === false ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                  <button onClick={() => setEditing({ ...item })} title="Edit"
                    className="rounded-lg p-2 text-muted-foreground hover:bg-surface hover:text-primary">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button onClick={() => remove(item)} title="Delete"
                    className="rounded-lg p-2 text-muted-foreground hover:bg-red-500/10 hover:text-red-500">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ---------- Add/Edit Modal ---------- */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 sm:items-center">
          <form onSubmit={save} className="my-8 w-full max-w-2xl rounded-2xl border border-border bg-card shadow-2xl animate-fade-in" style={{ animationDuration: "0.25s" }}>
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h3 className="text-lg font-semibold">{editing._id ? "Edit" : "Add"} {resource.singular}</h3>
              <button type="button" onClick={() => setEditing(null)} aria-label="Close"><X className="h-5 w-5" /></button>
            </div>
            {/* Fields — `half: true` wale 2 column me */}
            <div className="grid max-h-[65vh] gap-4 overflow-y-auto px-6 py-5 sm:grid-cols-2">
              {resource.fields.map((field) => (
                <div key={field.name} className={field.half ? "" : "sm:col-span-2"}>
                  <FieldInput field={field} value={editing[field.name]}
                    onChange={(v) => setEditing((d) => ({ ...d, [field.name]: v }))} />
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-3 border-t border-border px-6 py-4">
              <button type="button" onClick={() => setEditing(null)} className="rounded-xl border border-border px-4 py-2 text-sm hover:bg-surface">Cancel</button>
              <button type="submit" disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:brightness-110 disabled:opacity-60">
                {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
