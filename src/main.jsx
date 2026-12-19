/**
 * ============================================================
 *  main.jsx — React app ka entry point (yahin se sab shuru hota hai)
 * ============================================================
 *  Simple routing:
 *   - URL "/admin" se shuru ho → Admin Panel dikhao
 *   - Baaki sab → Public portfolio website
 *  Admin panel `lazy` load hota hai — yaani normal visitor ke browser me
 *  admin ka code download hi nahi hota (website fast rehti hai).
 * ============================================================
 */
import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { ThemeProvider } from "@/context/ThemeContext";
import { PortfolioProvider } from "@/context/PortfolioContext";

// Admin panel ka code alag file (chunk) me banta hai, zarurat pe hi load hota hai
// (main.jsx kuch export nahi karti, isliye fast-refresh wala lint rule yahan lagu nahi hota)
// eslint-disable-next-line react-refresh/only-export-components
const AdminApp = lazy(() => import("@/admin/AdminApp.jsx"));

const isAdmin = window.location.pathname.startsWith("/admin");

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider>
      {isAdmin ? (
        // Admin load hone tak ek chhota loader
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center text-muted-foreground">
              Loading admin…
            </div>
          }
        >
          <AdminApp />
        </Suspense>
      ) : (
        <PortfolioProvider>
          <App />
        </PortfolioProvider>
      )}
    </ThemeProvider>
  </StrictMode>,
);
