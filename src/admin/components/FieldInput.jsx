/**
 * ============================================================
 *  admin/components/FieldInput.jsx — Ek field, type ke hisaab se input
 * ============================================================
 *  resources.js me jo `type` likha hai, uske hisaab se sahi input banta hai.
 *  Har input `value` leta hai aur badalne pe `onChange(newValue)` bulata hai.
 *  Array wale types (tags, lines, paragraphs) ko hum text me dikhate hain
 *  aur save karte waqt wapas array bana dete hain.
 * ============================================================
 */
import { useRef, useState } from "react";
import { ChevronDown, ChevronUp, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { api, resolveImage } from "@/api/client";

// Label + input ka common wrapper
const Label = ({ field, children }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-medium text-foreground">
      {field.label} {field.required && <span className="text-red-500">*</span>}
    </span>
    {children}
  </label>
);

/**
 * Array ↔ text helpers — inko "draft" text state me rakhte hain
 * taaki type karte waqt comma/enter turant gayab na ho.
 */
const toText = {
  tags: (v) => (v || []).join(", "),
  lines: (v) => (v || []).join("\n"),
  paragraphs: (v) => (v || []).join("\n\n"),
};
const fromText = {
  tags: (t) => t.split(",").map((s) => s.trim()).filter(Boolean),
  lines: (t) => t.split("\n").map((s) => s.trim()).filter(Boolean),
  paragraphs: (t) => t.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean),
};

/** Array field (tags/lines/paragraphs): andar text, bahar array */
function ArrayTextInput({ field, value, onChange }) {
  const [draft, setDraft] = useState(() => toText[field.type](value));
  const isTags = field.type === "tags";
  const handle = (e) => {
    setDraft(e.target.value);
    onChange(fromText[field.type](e.target.value)); // Parent ko array bhejo
  };
  return isTags ? (
    <div>
      <input className="input" value={draft} onChange={handle} placeholder="React, Node.js, MongoDB" />
      {/* Preview chips */}
      <div className="mt-2 flex flex-wrap gap-1.5">
        {(value || []).map((t) => (
          <span key={t} className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs text-primary">
            {t}
          </span>
        ))}
      </div>
    </div>
  ) : (
    <textarea className="input resize-y" rows={field.rows || 4} value={draft} onChange={handle} />
  );
}

/** Image/file field: URL likho YA file upload karo (backend /api/upload) */
function ImageInput({ field, value, onChange }) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const upload = async (file) => {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file); // backend me upload.single("file")
      const res = await api("/api/upload", { method: "POST", body: form });
      onChange(res.url);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      fileRef.current.value = ""; // Same file dobara choose ho sake
    }
  };

  const isPdf = value?.toLowerCase().endsWith(".pdf");
  return (
    <div className="flex gap-3">
      {/* Chhota preview */}
      <div className="flex h-[74px] w-[74px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface text-xs text-muted-foreground">
        {value && !isPdf ? (
          <img src={resolveImage(value)} alt="" className="h-full w-full object-cover" />
        ) : (
          <span>{isPdf ? "PDF" : "No file"}</span>
        )}
      </div>
      <div className="flex-1 space-y-2">
        <input
          className="input"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/projects/my-image.png ya https://..."
        />
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:border-primary hover:text-primary disabled:opacity-60"
          >
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            {uploading ? "Uploading..." : "Upload file"}
          </button>
          {error && <span className="text-xs text-red-500">{error}</span>}
        </div>
        <input
          ref={fileRef}
          type="file"
          hidden
          accept={field.accept || "image/*"}
          onChange={(e) => upload(e.target.files?.[0])}
        />
      </div>
    </div>
  );
}

/** List field: chhote objects ki list (social links, highlight cards) */
function ListInput({ field, value = [], onChange }) {
  const items = Array.isArray(value) ? value : [];
  const update = (i, key, v) => onChange(items.map((it, idx) => (idx === i ? { ...it, [key]: v } : it)));
  const remove = (i) => onChange(items.filter((_, idx) => idx !== i));
  // Upar/neeche khiskana — array me do items ki jagah badal do
  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const copy = [...items];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    onChange(copy);
  };
  const add = () => {
    // Naya khali item — select field ho to pehla option default
    const blank = Object.fromEntries(field.subfields.map((s) => [s.name, s.options?.[0] ?? ""]));
    onChange([...items, blank]);
  };

  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="rounded-xl border border-border bg-surface/50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {field.itemLabel} {i + 1}
            </span>
            <div className="flex gap-1">
              <button type="button" onClick={() => move(i, -1)} className="rounded p-1 hover:bg-muted" aria-label="Move up">
                <ChevronUp className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => move(i, 1)} className="rounded p-1 hover:bg-muted" aria-label="Move down">
                <ChevronDown className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => remove(i)} className="rounded p-1 text-red-500 hover:bg-red-500/10" aria-label="Remove">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {field.subfields.map((sub) => (
              <div key={sub.name} className={sub.type === "textarea" ? "sm:col-span-2" : ""}>
                <FieldInput field={sub} value={item[sub.name]} onChange={(v) => update(i, sub.name, v)} />
              </div>
            ))}
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={add}
        className="inline-flex items-center gap-2 rounded-lg border border-dashed border-border px-4 py-2 text-sm text-muted-foreground hover:border-primary hover:text-primary"
      >
        <Plus className="h-4 w-4" /> Add {field.itemLabel}
      </button>
    </div>
  );
}

/**
 * JSON field (jaise project ka architecture data).
 * Andar text rakhte hain; sahi JSON ho tabhi object upar (onChange) bhejte hain.
 * Galat JSON → laal error, aur purana sahi data hi save hoga.
 */
function JsonInput({ field, value, onChange }) {
  const [text, setText] = useState(() => (value ? JSON.stringify(value, null, 2) : ""));
  const [error, setError] = useState("");
  const handle = (t) => {
    setText(t);
    if (!t.trim()) {
      setError("");
      return onChange(null); // khali = feature off
    }
    try {
      onChange(JSON.parse(t));
      setError("");
    } catch (e) {
      setError(`Invalid JSON — this change won't be saved (${e.message})`);
    }
  };
  return (
    <>
      <textarea
        className={`input resize-y font-mono text-xs ${error ? "border-red-500" : ""}`}
        rows={field.rows || 10}
        value={text}
        spellCheck={false}
        onChange={(e) => handle(e.target.value)}
      />
      {error && <span className="mt-1 block text-xs text-red-500">{error}</span>}
    </>
  );
}

/** MAIN component — type dekhkar sahi input */
export default function FieldInput({ field, value, onChange }) {
  switch (field.type) {
    case "textarea":
      return (
        <Label field={field}>
          <textarea
            className="input resize-y"
            rows={field.rows || 3}
            value={value ?? ""}
            required={field.required}
            onChange={(e) => onChange(e.target.value)}
          />
        </Label>
      );

    case "number":
      return (
        <Label field={field}>
          <input
            type="number"
            className="input"
            value={value ?? ""}
            // Khali chhoda to 0 — warna Number() se number bana do
            onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
          />
        </Label>
      );

    case "boolean":
      // Toggle switch
      return (
        <div className="flex h-full items-end pb-2">
          <button
            type="button"
            role="switch"
            aria-checked={!!value}
            onClick={() => onChange(!value)}
            className="flex items-center gap-3 text-sm"
          >
            <span className={`relative h-6 w-11 rounded-full transition-colors ${value ? "bg-primary" : "bg-muted"}`}>
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${value ? "left-[22px]" : "left-0.5"}`}
              />
            </span>
            {field.label}
          </button>
        </div>
      );

    case "select":
      return (
        <Label field={field}>
          <select className="input" value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
            {field.options.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </Label>
      );

    case "date":
      return (
        <Label field={field}>
          <input type="date" className="input" value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
        </Label>
      );

    case "tags":
    case "lines":
    case "paragraphs":
      return (
        <Label field={field}>
          <ArrayTextInput field={field} value={value} onChange={onChange} />
        </Label>
      );

    case "json":
      return (
        <Label field={field}>
          <JsonInput field={field} value={value} onChange={onChange} />
        </Label>
      );

    case "image":
      return (
        <div>
          <span className="mb-1.5 block text-sm font-medium">{field.label}</span>
          <ImageInput field={field} value={value} onChange={onChange} />
        </div>
      );

    case "list":
      return (
        <div>
          <span className="mb-2 block text-sm font-medium">{field.label}</span>
          <ListInput field={field} value={value} onChange={onChange} />
        </div>
      );

    default: {
      // "text" (default)
      const listId = field.suggestions ? `dl-${field.name}` : undefined;
      return (
        <Label field={field}>
          <input
            type="text"
            className="input"
            value={value ?? ""}
            required={field.required}
            placeholder={field.placeholder}
            list={listId}
            onChange={(e) => onChange(e.target.value)}
          />
          {/* Suggestions dropdown (datalist) */}
          {listId && (
            <datalist id={listId}>
              {field.suggestions.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          )}
        </Label>
      );
    }
  }
}
