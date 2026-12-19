/**
 * ============================================================
 *  architectures.js — Personal projects ka "Architecture Viewer" data
 * ============================================================
 *  Ye data har project ke ASLI code (GitHub repo) ko padhkar banaya gaya hai —
 *  routes, models, auth middleware sab repo se. Key = project ka GitHub URL.
 *
 *  defaultData.js isse projects me `architecture` field ke roop me jodta hai,
 *  aur seed / migrate script ise MongoDB me daal deti hai. Baad me badalna ho to
 *  admin panel → Projects → project kholo → "Architecture Viewer data (JSON)".
 *
 *  Shape:
 *   summary    → 1-2 line me system kaise chalta hai
 *   layers     → [{ name, nodes: [{ label, detail }] }]   (Client → Server → Data)
 *   apiFlow    → { steps: [...], endpoints: [{ method, path, desc, auth }] }
 *   database   → { entities: [{ name, fields: [{ name, type, note }] }], relations: [{ from, to, type, label }] }
 *   auth       → { method, steps: [...] }
 *   decisions  → [{ tech, why }]
 * ============================================================
 */

export const architectures = {
  "https://github.com/parmanand-ray/chat-app": {
    summary:
      "A React SPA logs users in with a JWT cookie and sends messages through Express REST endpoints. They are stored in MongoDB and pushed instantly to the recipient over Socket.io, along with online status and read receipts.",
    layers: [
      {
        name: "Client",
        nodes: [
          { label: "React SPA", detail: "React 19 · Vite · React Router" },
          { label: "State", detail: "Redux Toolkit (user & message slices)" },
          { label: "UI", detail: "Tailwind CSS · React Toastify" },
          { label: "Realtime client", detail: "socket.io-client · Axios withCredentials" },
        ],
      },
      {
        name: "Server",
        nodes: [
          { label: "Express API", detail: "Node.js · REST under /api" },
          { label: "Socket.io server", detail: "Shared HTTP server · userId→socketId map" },
          { label: "Middleware", detail: "isAuth (JWT) · isAdmin · Multer uploads" },
        ],
      },
      {
        name: "Data & Services",
        nodes: [
          { label: "MongoDB", detail: "Mongoose models: User, Message, Conversation" },
          { label: "Cloudinary", detail: "Profile & chat image hosting" },
        ],
      },
    ],
    apiFlow: {
      steps: [
        "Client sends POST /api/message/send/:receiver with text/image and the JWT cookie",
        "isAuth verifies the token and sets req.userId",
        "Multer saves any image locally, then it is uploaded to Cloudinary and the temp file deleted",
        "Message is saved and the Conversation is created or updated with lastMessage",
        "Server emits newMessage and conversationUpdated to the receiver's socket",
        "API returns 201 with the saved message",
      ],
      endpoints: [
        { method: "POST", path: "/api/auth/signup", desc: "Register and set token cookie", auth: false },
        { method: "POST", path: "/api/auth/login", desc: "Login with username or email", auth: false },
        { method: "GET", path: "/api/auth/logout", desc: "Clear token cookie", auth: false },
        { method: "GET", path: "/api/user/current", desc: "Get logged-in user", auth: true },
        { method: "GET", path: "/api/user/all-users", desc: "Users with last message & unread count", auth: true },
        { method: "PUT", path: "/api/user/profile", desc: "Update name/avatar", auth: true },
        { method: "POST", path: "/api/message/send/:receiver", desc: "Send text or image message", auth: true },
        { method: "GET", path: "/api/message/get/:receiver", desc: "Fetch chat history, mark as read", auth: true },
        { method: "GET", path: "/api/admin/users", desc: "Admin: list all users", auth: true },
        { method: "PUT", path: "/api/admin/users/:id", desc: "Admin: edit user/role", auth: true },
        { method: "DELETE", path: "/api/admin/users/:id", desc: "Admin: delete user", auth: true },
        { method: "WS", path: "newMessage · online users · messagesRead", desc: "Live messages, presence, read receipts", auth: false },
      ],
    },
    database: {
      entities: [
        {
          name: "User",
          fields: [
            { name: "name", type: "String" },
            { name: "username", type: "String", note: "unique" },
            { name: "email", type: "String", note: "unique" },
            { name: "password", type: "String", note: "bcrypt hash" },
            { name: "image", type: "String", note: "Cloudinary URL" },
            { name: "role", type: "String", note: "user / admin" },
          ],
        },
        {
          name: "Message",
          fields: [
            { name: "sender", type: "ObjectId", note: "ref User" },
            { name: "receiver", type: "ObjectId", note: "ref User" },
            { name: "message", type: "String" },
            { name: "image", type: "String", note: "Cloudinary URL" },
            { name: "isRead", type: "Boolean", note: "default false" },
            { name: "readAt", type: "Date" },
          ],
        },
        {
          name: "Conversation",
          fields: [
            { name: "participants", type: "[ObjectId]", note: "ref User" },
            { name: "messages", type: "[ObjectId]", note: "ref Message" },
            { name: "lastMessage", type: "ObjectId", note: "ref Message" },
          ],
        },
      ],
      relations: [
        { from: "Message", to: "User", type: "N-1", label: "sender" },
        { from: "Message", to: "User", type: "N-1", label: "receiver" },
        { from: "Conversation", to: "User", type: "N-N", label: "participants" },
        { from: "Conversation", to: "Message", type: "1-N", label: "messages" },
        { from: "Conversation", to: "Message", type: "1-1", label: "lastMessage" },
      ],
    },
    auth: {
      method: "JWT in httpOnly cookie + bcrypt, role-based admin check",
      steps: [
        "Signup checks that username and email are unique and the password is at least 6 characters",
        "Password is hashed with bcrypt (10 salt rounds) and the user is saved",
        "Server signs a JWT {userId}, valid for 2 days, and sets it as an httpOnly, secure, SameSite=None cookie",
        "Login accepts username or email and compares the password with bcrypt",
        "isAuth middleware verifies the cookie token on /api/user and /api/message routes",
        "isAdmin middleware loads the user's role and allows only admins on /api/admin",
      ],
    },
    decisions: [
      { tech: "Socket.io", why: "Pushes new messages, online-user lists and read receipts to connected users instantly, without polling." },
      { tech: "Redux Toolkit", why: "Keeps the current user, selected chat, messages and socket state in one shared store across pages." },
      { tech: "MongoDB + Mongoose", why: "Stores User, Message and Conversation documents and uses aggregation to count unread messages per sender." },
      { tech: "Cloudinary + Multer", why: "Multer accepts images (jpg/png/webp, max 2 MB) to disk, then they are uploaded to Cloudinary and only the URL is stored." },
      { tech: "JWT httpOnly cookie", why: "Keeps the token out of JavaScript, and the browser sends it automatically with withCredentials requests." },
    ],
  },

  "https://github.com/parmanand-ray/resume-builder": {
    summary:
      "A React app lets users build resumes from templates, saved through a JWT-protected Express API to MongoDB. An OpenAI-compatible LLM improves summaries and job descriptions and turns uploaded PDF resumes into structured data.",
    layers: [
      {
        name: "Client",
        nodes: [
          { label: "React SPA", detail: "React 19 · Vite · React Router" },
          { label: "State & UI", detail: "Redux Toolkit · Tailwind · lucide-react" },
          { label: "Resume tools", detail: "4 templates · pdfjs PDF parsing · print to PDF" },
        ],
      },
      {
        name: "Server",
        nodes: [
          { label: "Express 5 API", detail: "Node.js · /api/users, /api/resumes, /api/ai" },
          { label: "Auth middleware", detail: "Bearer JWT (protect)" },
          { label: "AI controller", detail: "OpenAI SDK chat completions" },
        ],
      },
      {
        name: "Data & Services",
        nodes: [
          { label: "MongoDB", detail: "Mongoose models: User, Resume" },
          { label: "LLM API", detail: "OpenAI-compatible endpoint (configurable base URL/model)" },
          { label: "ImageKit", detail: "Profile photo upload, face crop, background removal" },
        ],
      },
    ],
    apiFlow: {
      steps: [
        "User clicks AI Enhance on the professional summary",
        "Client sends POST /api/ai/enhance-pro-sum with a Bearer token and userContent",
        "protect middleware verifies the JWT and sets req.userId",
        "Server calls chat.completions with a resume-writer system prompt",
        "LLM returns a 1-2 sentence ATS-friendly summary",
        "API returns enhancedContent and the form field is updated",
      ],
      endpoints: [
        { method: "POST", path: "/api/users/register", desc: "Create account, return JWT", auth: false },
        { method: "POST", path: "/api/users/login", desc: "Login, return JWT", auth: false },
        { method: "GET", path: "/api/users/data", desc: "Get current user", auth: true },
        { method: "GET", path: "/api/users/resumes", desc: "List user's resumes", auth: true },
        { method: "POST", path: "/api/resumes/create", desc: "Create blank resume", auth: true },
        { method: "PUT", path: "/api/resumes/update", desc: "Save resume data and photo", auth: true },
        { method: "GET", path: "/api/resumes/get/:resumeId", desc: "Get own resume", auth: true },
        { method: "DELETE", path: "/api/resumes/delete/:resumeId", desc: "Delete resume", auth: true },
        { method: "GET", path: "/api/resumes/public/:resumeId", desc: "View shared public resume", auth: false },
        { method: "POST", path: "/api/ai/enhance-pro-sum", desc: "AI-improve professional summary", auth: true },
        { method: "POST", path: "/api/ai/enhance-job-desc", desc: "AI-improve job description", auth: true },
        { method: "POST", path: "/api/ai/upload-resume", desc: "AI-extract PDF text into a new resume", auth: true },
      ],
    },
    database: {
      entities: [
        {
          name: "User",
          fields: [
            { name: "name", type: "String", note: "required" },
            { name: "email", type: "String", note: "unique" },
            { name: "password", type: "String", note: "bcrypt (pre-save hook)" },
          ],
        },
        {
          name: "Resume",
          fields: [
            { name: "userId", type: "ObjectId", note: "ref User" },
            { name: "title", type: "String" },
            { name: "public", type: "Boolean", note: "shareable link" },
            { name: "template", type: "String", note: "default classic" },
            { name: "accent_color", type: "String" },
            { name: "professional_summary", type: "String" },
            { name: "personal_info", type: "Object", note: "name, email, phone…" },
            { name: "experience / projects / education", type: "[Object]", note: "embedded" },
          ],
        },
      ],
      relations: [{ from: "Resume", to: "User", type: "N-1", label: "userId" }],
    },
    auth: {
      method: "JWT Bearer token in localStorage + bcrypt",
      steps: [
        "Register checks that the email is unique, and a Mongoose pre-save hook hashes the password with bcrypt",
        "Server signs a JWT {id} valid for 7 days and returns it with the user",
        "Login compares the password with bcrypt and returns a new JWT",
        "Client stores the token in localStorage and sends an Authorization: Bearer header",
        "protect middleware verifies the token and handles expired or invalid tokens",
        "Resume queries filter by userId, so users only see their own data",
      ],
    },
    decisions: [
      { tech: "OpenAI SDK (configurable base URL)", why: "Enhances summaries and job descriptions and uses JSON mode to turn raw resume text into the Resume schema." },
      { tech: "pdfjs-dist", why: "Extracts text from uploaded PDF resumes in the browser before it is sent to the AI endpoint." },
      { tech: "MongoDB + Mongoose", why: "Stores each resume as one document with embedded experience, project and education arrays." },
      { tech: "ImageKit", why: "Uploads profile photos with a face-focused 300×300 crop and optional AI background removal." },
      { tech: "Redux Toolkit", why: "Holds the auth state (user and token) across the dashboard, builder and preview pages." },
      { tech: "window.print", why: "Downloads the resume as PDF from the rendered template, with no server-side PDF generation." },
    ],
  },

  "https://github.com/parmanand-ray/wonderLust": {
    summary:
      "A server-rendered Express MVC app where users sign up, list rooms with photos uploaded to Cloudinary, and leave reviews. Data is stored in MongoDB, and each listing page shows a Leaflet map located through OpenStreetMap geocoding.",
    layers: [
      {
        name: "Client",
        nodes: [
          { label: "EJS views", detail: "ejs-mate layouts · Bootstrap styling" },
          { label: "Map", detail: "Leaflet + OpenStreetMap Nominatim geocoding" },
          { label: "Flash messages", detail: "connect-flash" },
        ],
      },
      {
        name: "Server",
        nodes: [
          { label: "Express MVC", detail: "Routes → Controllers → Models" },
          { label: "Middleware", detail: "isLoggedIn · isOwner · isReviewAuthor · Joi validation" },
          { label: "Auth", detail: "Passport local · express-session" },
        ],
      },
      {
        name: "Data & Services",
        nodes: [
          { label: "MongoDB", detail: "Mongoose: Listing, Review, User" },
          { label: "Session store", detail: "connect-mongo (encrypted)" },
          { label: "Cloudinary", detail: "multer-storage-cloudinary uploads" },
        ],
      },
    ],
    apiFlow: {
      steps: [
        "Logged-in user submits the new listing form (POST /listings, multipart)",
        "isLoggedIn checks the Passport session, or redirects to /login",
        "Multer streams the image straight to Cloudinary",
        "Joi validates the listing fields (title, price, location, category…)",
        "Controller saves the Listing with owner = current user and image url/filename",
        "Server sets a success flash and redirects to /listings",
      ],
      endpoints: [
        { method: "GET", path: "/listings", desc: "All listings, filter by category/city", auth: false },
        { method: "POST", path: "/listings", desc: "Create listing with image", auth: true },
        { method: "GET", path: "/listings/new", desc: "New listing form", auth: true },
        { method: "GET", path: "/listings/:id", desc: "Listing details, reviews & map", auth: false },
        { method: "GET", path: "/listings/:id/edit", desc: "Edit form (owner only)", auth: true },
        { method: "PUT", path: "/listings/:id", desc: "Update listing (owner only)", auth: true },
        { method: "DELETE", path: "/listings/:id", desc: "Delete listing and its reviews", auth: true },
        { method: "POST", path: "/listings/:id/reviews", desc: "Add review", auth: true },
        { method: "DELETE", path: "/listings/:id/reviews/:reviewId", desc: "Delete own review", auth: true },
        { method: "POST", path: "/signup", desc: "Register and auto-login", auth: false },
        { method: "POST", path: "/login", desc: "Passport local login", auth: false },
        { method: "GET", path: "/logout", desc: "End session", auth: false },
      ],
    },
    database: {
      entities: [
        {
          name: "Listing",
          fields: [
            { name: "title", type: "String", note: "required" },
            { name: "description", type: "String" },
            { name: "image", type: "{url, filename}", note: "Cloudinary" },
            { name: "price", type: "Number" },
            { name: "location / city / state / country", type: "String" },
            { name: "category", type: "String", note: "enum of 16" },
            { name: "reviews", type: "[ObjectId]", note: "ref Review" },
            { name: "owner", type: "ObjectId", note: "ref User" },
          ],
        },
        {
          name: "Review",
          fields: [
            { name: "comment", type: "String" },
            { name: "rating", type: "Number", note: "1-5" },
            { name: "date", type: "Date", note: "default now" },
            { name: "author", type: "ObjectId", note: "ref User" },
          ],
        },
        {
          name: "User",
          fields: [
            { name: "email", type: "String", note: "required" },
            { name: "username", type: "String", note: "passport-local-mongoose" },
            { name: "hash / salt", type: "String", note: "passport-local-mongoose" },
          ],
        },
      ],
      relations: [
        { from: "Listing", to: "User", type: "N-1", label: "owner" },
        { from: "Listing", to: "Review", type: "1-N", label: "reviews (cascade delete)" },
        { from: "Review", to: "User", type: "N-1", label: "author" },
      ],
    },
    auth: {
      method: "Passport local (passport-local-mongoose) + express-session stored in MongoDB",
      steps: [
        "Signup calls User.register, which salts and hashes the password (pbkdf2), then logs the user in",
        "Login uses passport.authenticate('local') and shows a flash message on failure",
        "Session is saved in MongoDB through connect-mongo with a 14-day httpOnly cookie",
        "isLoggedIn blocks protected routes and remembers the original URL to return to after login",
        "isOwner and isReviewAuthor allow only the owner to change a listing and only the author to delete a review",
      ],
    },
    decisions: [
      { tech: "EJS + MVC", why: "Pages are rendered on the server, with routes, controllers and models in separate folders." },
      { tech: "Passport + express-session", why: "Session login with passport-local-mongoose handling password hashing and user lookup." },
      { tech: "Cloudinary", why: "multer-storage-cloudinary uploads listing images directly, and the URL and filename are saved on the listing." },
      { tech: "Joi", why: "Validates listing and review form data before it reaches the database." },
      { tech: "Leaflet + Nominatim", why: "Turns the listing address into coordinates and shows it on a free OpenStreetMap map." },
      { tech: "connect-mongo", why: "Stores encrypted sessions in MongoDB, so logins survive server restarts." },
    ],
  },

  "https://github.com/parmanand-ray/Ai-chat": {
    summary:
      "A React chat UI sends each user message to a small Express server, which wraps it in a prompt and calls Google Gemini (gemini-2.5-flash), then returns the reply. There is no database or login, and chat history lives only in React state.",
    layers: [
      {
        name: "Client",
        nodes: [
          { label: "React SPA", detail: "React 19 · Vite · Tailwind CSS" },
          { label: "Chat UI", detail: "Message list in useState · fetch API" },
        ],
      },
      {
        name: "Server",
        nodes: [
          { label: "Express 5 API", detail: "Node.js · single POST /chat route" },
          { label: "Prompt wrapper", detail: "Plain-text, same-language reply rules" },
          { label: "Rate-limit handler", detail: "429 with Retry-After seconds" },
        ],
      },
      {
        name: "Data & Services",
        nodes: [{ label: "Google Gemini", detail: "@google/genai · gemini-2.5-flash" }],
      },
    ],
    apiFlow: {
      steps: [
        "User types a message and the UI adds it to the chat list",
        "Client sends POST /chat with { message }",
        "Server rejects empty messages with 400",
        "Server wraps the message in a system-style prompt and calls Gemini generateContent",
        "Server returns { success, message } with the reply text",
        "If Gemini's quota is hit, server returns 429 with a Retry-After time",
      ],
      endpoints: [{ method: "POST", path: "/chat", desc: "Send message, get Gemini reply", auth: false }],
    },
    database: { entities: [], relations: [] },
    auth: { method: "None", steps: [] },
    decisions: [
      { tech: "Google Gemini (gemini-2.5-flash)", why: "Fast, low-cost model used through the official @google/genai SDK to answer messages." },
      { tech: "Express backend proxy", why: "Keeps the Gemini API key on the server instead of exposing it in the browser." },
      { tech: "Prompt rules", why: "Instructs the model to avoid markdown and reply in the user's language, so plain-text replies display cleanly." },
      { tech: "429 retry handling", why: "Reads the wait time from Gemini errors and returns a Retry-After header with a friendly message." },
      { tech: "React + Tailwind", why: "Lightweight single-component chat UI with local state and no extra state library." },
    ],
  },
};
