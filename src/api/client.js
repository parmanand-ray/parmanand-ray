/**
 * ============================================================
 *  api/client.js — Backend (Node/Express) se baat karne ka helper
 * ============================================================
 *  Har jagah `fetch` likhne ki bajay ye chhota sa wrapper use karte hain:
 *   - Base URL ek jagah set hota hai
 *   - Admin login ka JWT token apne aap header me lag jaata hai
 *   - Error aane pe saaf message ke saath Error throw hota hai
 * ============================================================
 */

// VITE_API_URL: production me backend ka URL (jaise https://my-api.onrender.com)
// Local dev me khali rehta hai — tab vite.config.js ka proxy `/api` ko localhost:5000 bhej deta hai.
export const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

// localStorage me admin token is naam se save hota hai
const TOKEN_KEY = "portfolio_admin_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

/**
 * Image ka poora URL banata hai.
 * "/uploads/abc.png" jaisa path backend pe hota hai — to usme API_URL jodna padta hai.
 * "/profile.png" (frontend ke public/ folder wali) aur "https://..." waise hi rehti hain.
 */
export const resolveImage = (src) => {
  if (!src) return "";
  if (src.startsWith("/uploads/")) return `${API_URL}${src}`;
  return src;
};

/**
 * Main request function.
 * @param {string} path  - jaise "/api/projects"
 * @param {object} options - method, body (object ya FormData), etc.
 */
export async function api(path, { method = "GET", body, signal } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`; // Admin routes ke liye

  // FormData (file upload) ke saath Content-Type browser khud set karta hai
  const isForm = body instanceof FormData;
  if (body && !isForm) headers["Content-Type"] = "application/json";

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    signal,
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });

  // Response JSON hai to parse karo, warna null
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    // 401 = token expire/galat — token hata do taaki dobara login ho
    if (res.status === 401) clearToken();
    throw new Error(data?.message || `Request failed (${res.status})`);
  }
  return data;
}
