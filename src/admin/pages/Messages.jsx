/**
 * ============================================================
 *  admin/pages/Messages.jsx — Contact form se aaye messages
 * ============================================================
 *  Left: messages ki list (unread bold), Right: chuna hua message.
 *  Message kholte hi apne aap "read" mark ho jaata hai.
 *  Reply button → aapka email app khulta hai (mailto:).
 * ============================================================
 */
import { useEffect, useState } from "react";
import { Mail, MailOpen, Reply, Trash2 } from "lucide-react";
import { api } from "@/api/client";
import { useToast } from "../components/Toast";

export default function Messages() {
  const toast = useToast();
  const [messages, setMessages] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("/api/messages")
      .then(setMessages)
      .catch((e) => toast(e.message, "error"))
      .finally(() => setLoading(false));
  }, [toast]);

  const selected = messages.find((m) => m._id === selectedId);

  // read/unread set karna
  const setRead = async (msg, read) => {
    try {
      const updated = await api(`/api/messages/${msg._id}`, { method: "PATCH", body: { read } });
      setMessages((list) => list.map((m) => (m._id === updated._id ? updated : m)));
    } catch (err) {
      toast(err.message, "error");
    }
  };

  const open = (msg) => {
    setSelectedId(msg._id);
    if (!msg.read) setRead(msg, true); // Kholte hi read
  };

  const remove = async (msg) => {
    if (!window.confirm("Ye message delete karna hai?")) return;
    try {
      await api(`/api/messages/${msg._id}`, { method: "DELETE" });
      setMessages((list) => list.filter((m) => m._id !== msg._id));
      setSelectedId(null);
      toast("Message deleted");
    } catch (err) {
      toast(err.message, "error");
    }
  };

  if (loading) return <p className="text-muted-foreground">Loading…</p>;
  if (!messages.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
        Abhi tak koi message nahi aaya. Website ke contact form se aaye messages yahan dikhenge.
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_1fr]">
      {/* List */}
      <ul className="max-h-[75vh] divide-y divide-border overflow-y-auto rounded-2xl border border-border bg-card">
        {messages.map((m) => (
          <li key={m._id}>
            <button onClick={() => open(m)}
              className={`w-full px-5 py-4 text-left transition-colors hover:bg-surface ${selectedId === m._id ? "bg-surface" : ""}`}>
              <div className="flex items-center justify-between gap-2">
                <span className={`truncate ${m.read ? "" : "font-semibold"}`}>
                  {!m.read && <span className="mr-2 inline-block h-2 w-2 rounded-full bg-primary" />}
                  {m.name}
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">{new Date(m.createdAt).toLocaleDateString()}</span>
              </div>
              <p className={`truncate text-sm ${m.read ? "text-muted-foreground" : "text-foreground"}`}>{m.subject}</p>
            </button>
          </li>
        ))}
      </ul>

      {/* Detail */}
      <div className="rounded-2xl border border-border bg-card p-6">
        {!selected ? (
          <p className="py-20 text-center text-muted-foreground">Padhne ke liye left se ek message chuno.</p>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-semibold">{selected.subject}</h3>
                <p className="text-sm text-muted-foreground">
                  {selected.name} &lt;{selected.email}&gt; · {new Date(selected.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex gap-2">
                <a href={`mailto:${selected.email}?subject=${encodeURIComponent("Re: " + selected.subject)}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground hover:brightness-110">
                  <Reply className="h-4 w-4" /> Reply
                </a>
                <button onClick={() => setRead(selected, !selected.read)} title={selected.read ? "Mark unread" : "Mark read"}
                  className="rounded-lg border border-border p-2 hover:bg-surface">
                  {selected.read ? <Mail className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />}
                </button>
                <button onClick={() => remove(selected)} title="Delete"
                  className="rounded-lg border border-border p-2 text-red-500 hover:bg-red-500/10">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            {/* whitespace-pre-wrap → message ki new lines waise hi dikhein */}
            <p className="whitespace-pre-wrap leading-relaxed">{selected.message}</p>
          </div>
        )}
      </div>
    </div>
  );
}
