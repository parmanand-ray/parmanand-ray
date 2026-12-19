/**
 * ============================================================
 *  PortfolioContext.jsx — Backend se poora portfolio data laata hai
 * ============================================================
 *  Flow:
 *   1) Shuru me `defaultData` (src/data) dikhta hai — page turant render ho jaata hai.
 *   2) Phir `/api/portfolio` call hota hai. Data mil gaya to wo replace ho jaata hai
 *      (yaani admin panel me jo edit kiya, wahi site pe dikhega).
 *   3) Backend band hai / error aaya → default data hi dikhta rehta hai. Site kabhi khali nahi.
 * ============================================================
 */
import { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/api/client";
import defaultData from "@/data/defaultData";
import { useTheme } from "@/context/ThemeContext";

const PortfolioContext = createContext(defaultData);

/**
 * API se aaye data me agar koi section khali/missing ho,
 * to us section ke liye default data use karo.
 */
function mergeWithDefaults(apiData) {
  const merged = { ...defaultData };
  for (const key of Object.keys(defaultData)) {
    const value = apiData?.[key];
    if (key === "profile") {
      // Profile object hai — field-by-field merge (jo field DB me nahi, wo default se)
      merged.profile = { ...defaultData.profile, ...(value || {}) };
    } else if (Array.isArray(value) && value.length > 0) {
      merged[key] = value;
    }
  }
  return merged;
}

export function PortfolioProvider({ children }) {
  const [data, setData] = useState(defaultData);
  const { setDefaults } = useTheme();

  useEffect(() => {
    // AbortController: component hat jaye to request cancel ho jaye (memory leak nahi)
    const controller = new AbortController();
    api("/api/portfolio", { signal: controller.signal })
      .then((res) => {
        const merged = mergeWithDefaults(res);
        setData(merged);
        setDefaults(merged.profile.defaultTheme, merged.profile.defaultMode); // Admin ki default theme + mode
      })
      .catch((err) => {
        // Backend nahi chal raha — koi baat nahi, default data dikh raha hai
        if (err.name !== "AbortError") {
          console.info("API se data nahi aaya, default data dikh raha hai:", err.message);
        }
      });
    return () => controller.abort();
  }, [setDefaults]);

  return <PortfolioContext.Provider value={data}>{children}</PortfolioContext.Provider>;
}

// Kisi bhi section me: const { profile, projects } = usePortfolio();
// eslint-disable-next-line react-refresh/only-export-components
export const usePortfolio = () => useContext(PortfolioContext);
