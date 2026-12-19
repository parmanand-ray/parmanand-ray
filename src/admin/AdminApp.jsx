/**
 * ============================================================
 *  admin/AdminApp.jsx — Admin panel ka main component
 * ============================================================
 *  1) Token hai? → /api/auth/me se check. Valid → panel, warna Login page
 *  2) Chhota sa router: URL /admin/projects → "projects" page
 *     (history.pushState se URL badalta hai, page reload nahi hota)
 *  3) Sidebar (desktop) / slide-in menu (mobile) + upar topbar
 * ============================================================
 */
import { useCallback, useEffect, useState } from "react";
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings as SettingsIcon,
  UserRound,
  X,
} from "lucide-react";
import { api, clearToken, getToken } from "@/api/client";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import ModeToggle from "@/components/ModeToggle";
import { ToastProvider } from "./components/Toast";
import { resources } from "./resources";
import Login from "./pages/Login";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import ResourceManager from "./pages/ResourceManager";
import ProfileEditor from "./pages/ProfileEditor";
import Messages from "./pages/Messages";
import Settings from "./pages/Settings";

// Sidebar ke saare links — resources.js wale apne aap jud jaate hain
const navItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "profile", label: "Profile & Content", icon: UserRound },
  ...Object.entries(resources).map(([id, r]) => ({ id, label: r.label, icon: r.icon })),
  { id: "messages", label: "Messages", icon: Mail },
  { id: "settings", label: "Settings", icon: SettingsIcon },
];

// URL se page id nikaalo: "/admin/projects" → "projects"
const pageFromUrl = () => window.location.pathname.replace(/^\/admin\/?/, "").split("/")[0] || "dashboard";

export default function AdminApp() {
  // Token hi nahi hai to check karne ki zarurat nahi — seedha login page
  const [auth, setAuth] = useState(() => ({ checking: !!getToken(), email: null }));
  const [page, setPage] = useState(pageFromUrl);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loginNotice, setLoginNotice] = useState(""); // reset ke baad login page pe success message

  // Shuru me token check
  useEffect(() => {
    document.title = "Admin Panel";
    if (!getToken()) return;
    api("/api/auth/me")
      .then((res) => setAuth({ checking: false, email: res.email }))
      .catch(() => setAuth({ checking: false, email: null }));
  }, []);

  // Browser ka back/forward button → page update
  useEffect(() => {
    const onPop = () => setPage(pageFromUrl());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Page badlo + URL update (reload ke bina)
  const navigate = useCallback((id) => {
    window.history.pushState(null, "", id === "dashboard" ? "/admin" : `/admin/${id}`);
    setPage(id);
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, []);

  const logout = () => {
    clearToken();
    setAuth({ checking: false, email: null });
  };

  // Token check chal raha hai
  if (auth.checking) {
    return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Checking session…</div>;
  }

  // Login nahi hai → email wale reset link se aaye ho to ResetPassword, warna Login page
  if (!auth.email) {
    if (page === "reset-password") {
      return (
        <ResetPassword
          onDone={(msg) => {
            window.history.replaceState(null, "", "/admin"); // token URL se hata do
            setLoginNotice(msg);
            setPage("dashboard");
          }}
        />
      );
    }
    return <Login notice={loginNotice} onLogin={(email) => setAuth({ checking: false, email })} />;
  }

  // Kaunsa page dikhana hai
  const renderPage = () => {
    if (resources[page]) return <ResourceManager key={page} resource={resources[page]} />;
    switch (page) {
      case "profile":
        return <ProfileEditor />;
      case "messages":
        return <Messages />;
      case "settings":
        return <Settings email={auth.email} />;
      default:
        return <Dashboard navigate={navigate} />;
    }
  };

  const current = navItems.find((n) => n.id === page) || navItems[0];

  // Sidebar ka content (desktop aur mobile dono me same)
  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-6 py-6">
        <a href="/admin" onClick={(e) => { e.preventDefault(); navigate("dashboard"); }} className="font-display text-xl font-bold">
          Admin<span className="text-primary">.</span>
        </a>
        <button className="lg:hidden" onClick={() => setMenuOpen(false)} aria-label="Close menu">
          <X className="h-5 w-5" />
        </button>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => navigate(item.id)}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              page === item.id ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" : "text-muted-foreground hover:bg-surface hover:text-foreground"
            }`}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </button>
        ))}
      </nav>
      <div className="space-y-1 border-t border-border p-3">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-surface hover:text-foreground">
          <ExternalLink className="h-4 w-4" /> View website
        </a>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-500 hover:bg-red-500/10">
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <ToastProvider>
      <div className="min-h-screen bg-background">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-border bg-card lg:block">{sidebar}</aside>

        {/* Mobile sidebar (overlay) */}
        {menuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setMenuOpen(false)} />
            <aside className="absolute inset-y-0 left-0 w-72 border-r border-border bg-card animate-fade-in" style={{ animationDuration: "0.2s" }}>
              {sidebar}
            </aside>
          </div>
        )}

        <div className="lg:pl-64">
          {/* Topbar */}
          <header className="sticky top-0 z-40 flex items-center justify-between border-b border-border glass-strong px-4 py-3 sm:px-8">
            <div className="flex items-center gap-3">
              <button className="lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </button>
              <h1 className="text-lg font-semibold">{current.label}</h1>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden text-sm text-muted-foreground sm:block">{auth.email}</span>
              <ModeToggle />
              <ThemeSwitcher />
            </div>
          </header>

          <main className="p-4 sm:p-8">{renderPage()}</main>
        </div>
      </div>
    </ToastProvider>
  );
}
