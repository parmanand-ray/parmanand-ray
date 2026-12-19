# Parmanand Ray — Portfolio + Admin Panel

React (Vite + Tailwind v4) portfolio website, aur uska **Admin Panel** jo Node.js + Express + MongoDB backend se chalta hai.
Saara content (profile, projects, skills, experience, education, certifications, testimonials) admin panel se edit hota hai, aur contact form ke messages bhi wahin aate hain.

## ✨ Features

**Website**
- Dark / Light mode (☾/☀) + 4 accent colors (Teal, Violet, Ocean, Sunset)
- **Developer Playground**: VS Code jaisa editor + interactive terminal (`help`, `ask`, `github`...) + Ctrl+K command palette
- **GitHub Activity**: live contribution graph, repos, stars, followers, recent commits, most-used languages
- **AI Portfolio Assistant** (✨ neeche-right): visitor sawaal pooche → local LLM (Ollama) + RAG se jawab. Ollama na ho to portfolio data se instant jawab
- Scroll animations, typing effect, active nav link, scroll progress bar, back-to-top
- Sections: Hero, About, Skills, Projects (filter ke saath), Client Work (slider), Experience timeline, Education & Certifications, Testimonials, Contact
- Backend band ho to bhi site chalti hai (`src/data/defaultData.js` wala data dikhta hai)

**Admin Panel** (`/admin`)
- JWT login, password change
- Har content type ka Add / Edit / Delete / Hide, search aur filter ke saath
- Image/PDF upload (local folder ya Cloudinary)
- Contact messages: read/unread, reply, delete
- Naye visitors ke liye default theme set karna

## 📁 Folder structure

```
├── src/                  ← Frontend (React)
│   ├── admin/            ← Admin panel (pages, form fields, resource config)
│   ├── api/client.js     ← Backend se baat karne ka helper
│   ├── components/       ← Reusable UI (Button, Reveal, ThemeSwitcher…)
│   ├── context/          ← Theme + Portfolio data (React Context)
│   ├── data/defaultData.js ← Default content (fallback + DB seed)
│   ├── layout/           ← Navbar, Footer
│   └── sections/         ← Website ke sections
├── server/               ← Backend (Node.js + Express + MongoDB)
│   ├── src/models/       ← Database schemas
│   ├── src/routes/       ← API routes
│   ├── src/middleware/   ← Auth (JWT) + error handling
│   └── src/seed.js       ← Default data ko DB me daalna
└── public/               ← Images, resume PDF
```

## 🚀 Local setup (pehli baar)

### 1. MongoDB Atlas (FREE) setup
1. https://www.mongodb.com/cloud/atlas pe account banao → **Create** → **M0 (Free)** cluster.
2. **Database Access** → ek user banao (username + password yaad rakho).
3. **Network Access** → **Add IP Address** → `0.0.0.0/0` (Allow from anywhere — Render jaisi hosting ke liye zaroori).
4. **Connect** → **Drivers** → connection string copy karo. `<password>` me apna password daalo, aur `.net/` ke baad `portfolio` likho:
   `mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/portfolio?retryWrites=true&w=majority`

### 2. Install + env
```bash
npm run setup                      # frontend + server dono ke packages
cp server/.env.example server/.env # phir server/.env me apni values bharo
```
`server/.env` me ye zaroor bharo: `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.

### 3. Database me default content daalo
```bash
npm run seed        # sirf khali collections bharta hai (safe)
# npm run seed:force   ← purana data mita ke dobara daalta hai (dhyan se!)
```

### 4. Chalao
```bash
npm run dev:all     # frontend (5173) + backend (5000) ek saath
```
- Website: http://localhost:5173
- Admin: http://localhost:5173/admin (login: `.env` wala ADMIN_EMAIL / ADMIN_PASSWORD)

### 5. (Optional) AI Assistant ke liye Ollama — free, local
1. https://ollama.com/download se install karo
2. Model download karo (~2 GB, ek hi baar):
   ```bash
   ollama pull llama3.2:3b
   ```
3. Backend restart karo → chat window me "AI · llama3.2:3b · running locally" dikhega.

Kaise kaam karta hai (RAG): `server/src/utils/knowledge.js` DB ke data ko chunks me todta hai, sawaal se
milte-julte chunks dhoondhta hai, aur sirf wahi LLM ko context me deta hai (`server/src/routes/chat.js`).
Admin panel me data badlo → chatbot ke jawab bhi 1 minute me update.

> ⚠️ Live site (Render free) pe Ollama nahi chal sakta (512 MB RAM). Wahan chatbot "instant answers"
> mode me chalega. Asli AI live chahiye to `.env` me Groq jaisa free OpenAI-compatible API daalo
> (`server/.env.example` me example hai) — code badalne ki zarurat nahi.

## 🌐 Deploy (free)

**Backend → Render.com (free web service)**
- Root directory: `server` · Build: `npm install` · Start: `npm start`
- Environment variables: `server/.env` wali saari values. `CLIENT_URL` me apna Vercel URL daalo.
- ⚠️ Free plan pe server ki disk har deploy pe saaf hoti hai — uploaded images ke liye Cloudinary (free) keys bhi daal do.
- ⚠️ Free plan 15 min idle ke baad so jaata hai; pehli request slow hogi. Tab tak website default data dikhati hai.

**Frontend → Vercel**
- Environment variable: `VITE_API_URL=https://your-api.onrender.com`
- `vercel.json` already `/admin` routes ko handle karta hai.

## 🔑 Scripts

| Command | Kaam |
| --- | --- |
| `npm run dev` | Sirf frontend |
| `npm run server` | Sirf backend (auto-restart) |
| `npm run dev:all` | Dono ek saath |
| `npm run seed` | DB me default data (khali collections me) |
| `npm run seed:force` | DB ka content mita ke default data dobara ⚠️ |
| `npm run build` | Production build (`dist/`) |
| `npm run lint` | Code check |
