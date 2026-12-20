# AlgoForge — AI-Powered DSA Preparation Platform

React · Node.js · Express · MongoDB · Generative AI · REST APIs

## Roadmap (built one phase at a time)

| Phase | Scope | Status |
|---|---|---|
| 1 | Foundation: Express API, MongoDB connection pool, health/keep-alive, React (Vite) shell | ✅ Done |
| 2 | Authentication: email/password + Sign in with Google, JWT in httpOnly cookie, protected routes | ✅ Done |
| 3 | Practice problems: categorized problem bank, filters, pagination, problem page | ⏳ Next |
| 4 | Visualizations & dry runs: step-by-step animations (sorting, searching, graphs, trees), run in the browser | |
| 5 | AI hints & explanations: streamed responses, tiered hints, cached in MongoDB | |
| 6 | Dashboard & progress tracking: solved counts, topic mastery, streaks | |
| 7 | Deployment & performance: Mumbai-region hosting, indexes, caching, monitoring | |

## Low-latency choices (applied from Phase 1)
- **Same region everywhere**: create the Atlas cluster in **AWS Mumbai (ap-south-1)** and host the API in the same region.
- **Warm connection pool** (`minPoolSize: 2`, idle sockets never closed), wire compression, short failure timeouts.
- **gzip** on API responses, 24h CORS preflight cache, HTTP keep-alive tuned for proxies.
- **Vite dev proxy** keeps API calls same-origin (no preflight); code-split routes and a separate React chunk.
- `Server-Timing` header on every response, so you can see server time in DevTools → Network.

## "Database runs forever"
MongoDB Atlas pauses Free clusters after **30 days with no connections**. `.github/workflows/keepalive.yml` connects to the database every 3 days (and optionally pings the deployed API), so it never goes idle.

Setup: move `deploy/keepalive.yml` to `.github/workflows/keepalive.yml`, push this repo to GitHub → **Settings → Secrets and variables → Actions** → add `MONGODB_URI` (and later `API_HEALTH_URL`, e.g. `https://your-api/api/health`). Run it once manually from the **Actions** tab to confirm.

> GitHub disables scheduled workflows in repos with no commits for 60 days. Any commit re-enables them; if you go quiet for months, re-enable it from the Actions tab.

## Authentication (Phase 2)
- **Email + password**: bcrypt-hashed (10 rounds ≈ 80 ms), validated with zod, rate-limited (20 tries / 15 min per IP).
- **Sign in with Google**: Google Identity Services button → ID token → verified on the server with `google-auth-library`.
- If someone signs up with email and later uses Google with the same (Google-verified) email, the accounts are linked, and vice versa.
- Session = JWT in an **httpOnly** cookie (`af_token`, 7 days). Protected routes check only the JWT signature, with no DB lookup, so they add ~0 ms.

| Endpoint | Purpose |
|---|---|
| `POST /api/auth/register` | `{ name, email, password }` |
| `POST /api/auth/login` | `{ email, password }` |
| `POST /api/auth/google` | `{ credential }` (Google ID token) |
| `POST /api/auth/logout` | clears the cookie |
| `GET /api/auth/me` | current user (requires sign-in) |

### Set up Google sign-in (one time)
1. Go to **console.cloud.google.com** → create a project → **APIs & Services → OAuth consent screen** → External → fill the app name and your email.
2. **Credentials → Create credentials → OAuth client ID** → type **Web application**.
3. Under **Authorized JavaScript origins** add `http://localhost:5173` and `http://localhost` (add your production URL later). No redirect URI is needed.
4. Copy the Client ID into **both** `server/.env` (`GOOGLE_CLIENT_ID`) and `client/.env` (`VITE_GOOGLE_CLIENT_ID`).

## Deployment
Live setup: React on Vercel, Express API on Render, MongoDB Atlas. Vercel proxies `/api/*` to Render so the login cookie is first-party.
Step-by-step guide, environment variables, Google OAuth setup, test checklist and troubleshooting are in [DEPLOYMENT.md](DEPLOYMENT.md).

## Run locally
1. Create a free cluster at mongodb.com/atlas (region: AWS Mumbai). Add a database user and allow your IP under Network Access.
2. API:
   ```bash
   cd server
   cp .env.example .env      # set MONGODB_URI, JWT_SECRET, GOOGLE_CLIENT_ID
   npm install
   npm run dev               # http://localhost:5000/api/health
   ```
3. Client (new terminal):
   ```bash
   cd client
   cp .env.example .env      # set VITE_GOOGLE_CLIENT_ID
   npm install
   npm run dev               # http://localhost:5173
   ```
The home page shows API status, database ping and browser→API round-trip time.

## Structure
```
server/
  src/index.js            boot, graceful shutdown
  src/app.js              middleware + routes
  src/config/db.js        Mongo connection (pooling, ping)
  src/routes/health.js    /api/health (DB ping), /api/health/live
  src/middleware/error.js 404 + error handler
  src/middleware/auth.js  requireAuth (JWT check)
  src/models/User.js      user schema
  src/controllers/auth.js register, login, Google, me, logout
  src/routes/auth.js      /api/auth/* + rate limits
  src/validators/auth.js  zod schemas
  src/utils/token.js      JWT + cookie helpers
  scripts/keepalive.js    used by the GitHub Action
client/
  src/App.jsx, pages/ (Home, Login, Register, Dashboard), lib/api.js
  src/context/AuthContext.jsx       session state
  src/components/GoogleButton.jsx   Sign in with Google
  src/components/ProtectedRoute.jsx
deploy/keepalive.yml      move to .github/workflows/ before pushing
```
