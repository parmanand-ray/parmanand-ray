/**
 * ============================================================
 *  admin/components/Toast.jsx — Chhote notification popups
 * ============================================================
 *  "Saved!", "Deleted", "Error..." jaise messages neeche-right me
 *  3 second ke liye dikhte hain. Kahin bhi use karo:
 *     const toast = useToast();
 *     toast("Saved!")              → success (hara)
 *     toast("Kuch galat hua", "error") → error (laal)
 * ============================================================
 */
import { createContext, useCallback, useContext, useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";

const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    // 3 sec baad apne aap hata do
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm shadow-xl animate-fade-in bg-card ${
              t.type === "error" ? "border-red-500/40 text-red-500" : "border-green-500/40 text-green-500"
            }`}
            style={{ animationDuration: "0.3s" }}
          >
            {t.type === "error" ? <AlertCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastContext);
