# AlgoForge deployment guide

Architecture: **Vercel** (React/Vite frontend) → **Render** (Express 5 API) → **MongoDB Atlas**.
This file is written phase by phase. Part A (backend on Render) is below; the Vercel and Google OAuth
parts are added in later phases.

---

## Part A: Backend on Render

### A1. Push the project to GitHub
```powershell
cd "C:\Users\charc\OneDrive\Desktop\ALGOFORGE"
git add .
git status          # make sure no .env file is listed
git commit -m "your message"
git push
```
Render deploys from the `main` branch of `Charchitsahoo/Algoforge`.

### A2. MongoDB Atlas network access
Atlas > **Network Access** must list `0.0.0.0/0` (status Active). Render's free plan has no fixed
outbound IP, so Atlas cannot be restricted to one address. The database user's password is what
protects the cluster, so use a long one.

### A3. Create the service from the Blueprint
1. Sign in at https://dashboard.render.com (use "Sign in with GitHub").
2. **New +** > **Blueprint** > connect `Charchitsahoo/Algoforge` (allow Render to access the repo when GitHub asks).
3. Render reads `render.yaml` and shows the service `algoforge-api`. It asks for these values:

| Variable | What to enter |
|---|---|
| `MONGODB_URI` | Your Atlas connection string (the same value as in `server/.env`) |
| `CLIENT_URL` | Temporary: `https://algoforge-placeholder.vercel.app`. Replace it after the Vercel deploy. |
| `GOOGLE_CLIENT_ID` | Temporary: `not-set-yet`. Replace it when Google OAuth is set up. |

`NODE_ENV=production` is fixed in the file, and `JWT_SECRET` is generated for you.
4. Click **Apply**. The first build takes a few minutes.

Settings the Blueprint applies (use these if you create the service manually with **New + > Web Service**):

| Setting | Value |
|---|---|
| Root Directory | `server` |
| Runtime | Node |
| Build Command | `npm ci` |
| Start Command | `npm start` |
| Health Check Path | `/health` |
| Region | Singapore |
| Instance type | Free |

### A4. Check the deploy
In the service's **Logs** you should see, in order:
```
Using Node.js version 22.x.x            (build log)
[api] CORS allows: https://algoforge-placeholder.vercel.app
[api] listening on 0.0.0.0:10000
[db] connected to ac-xxxx-shard-00-01.xxxx.mongodb.net
```
Then open `https://<your-service>.onrender.com/health`. Expected:
```json
{"status":"ok","uptime":12,"db":"connected"}
```
and `/api/health` should return `"status":"ok"` with a `dbLatencyMs` number.

If the build fails, the usual causes are: Root Directory not `server`; the Node version in the log is not 22;
`package-lock.json` not pushed.
If the service starts and then exits, the log names the problem (for example
`Missing environment variables: ...` or `MONGODB_URI still contains a <placeholder>`).

### A5. Verify client IP detection (one time)
> **Result measured through Vercel (Dec 2026):** `X-Forwarded-For` looked like
> `<visitor>, <Vercel server>, <Cloudflare address>, <Render internal 10.x address>`, so the visitor is the 4th
> entry from the right and `TRUST_PROXY=4` is correct. (Without Vercel it was 3.) `render.yaml` sets it.
> Vercel was also confirmed to forward the `Origin` header, so the cross-site request guard works.
> Limit: someone calling the Render address directly has only 3 hops and could fake their address to dodge the login limit. The steps below let you re-check it if
> Render ever changes its setup (symptom: `/api/debug/ip` shows a 10.x or Vercel address as `ip`).

The sign-in rate limit counts attempts per IP address. Render puts a proxy chain in front of the app, so
`TRUST_PROXY` (how many proxy hops to trust) must match it. Too low and every user shares one limit; too
high and an attacker can fake an address. Check it once:
1. Render > service > **Environment** > add `DEBUG_CLIENT_IP` = `1` > save (the service restarts).
2. Find your own public IP (search "what is my IP").
3. Open `https://<your-site>.vercel.app/api/debug/ip` (through Vercel, which is how real visitors arrive). You get `ip`,
   `xForwardedFor`, `trustProxy` and more. The same path also works directly on the Render address.
4. If `ip` equals your public IP, keep the default. Otherwise look at `xForwardedFor`: count from the
   **right** until your IP appears. If it is the 2nd entry from the right, set `TRUST_PROXY` = `2`.
5. Reload `/debug/ip` and confirm `ip` is now your public IP.
6. **Delete `DEBUG_CLIENT_IP`** from the Environment tab. The page then returns "Route not found".

**Re-measure after Vercel was added (Phase 9):** the chain changes because Vercel sits in front of Render, so repeat
these steps against the Vercel address. In the browser console on your Vercel site you can also check the Origin header:
`fetch('/api/debug/ip', {method:'POST'}).then(r=>r.json()).then(console.log)` and read `origin` (it should be your Vercel address).

### A6. Free-plan behaviour
Free web services spin down after 15 minutes without traffic and take about a minute to wake on the next
request. Your data is safe (it lives in Atlas). The first login after an idle period will be slow. The
Starter plan removes spin-down. The GitHub keep-alive job keeps **Atlas** from pausing; it does not keep Render awake.

### Environment variables (Render)
| Variable | Required | Notes |
|---|---|---|
| `NODE_ENV` | yes | `production` (set by the Blueprint) |
| `MONGODB_URI` | yes | Atlas connection string |
| `JWT_SECRET` | yes | 32+ characters, generated by Render |
| `CLIENT_URL` | yes | Exact frontend origin(s), comma-separated, no path |
| `GOOGLE_CLIENT_ID` | for Google sign-in | Same value as the frontend's `VITE_GOOGLE_CLIENT_ID` |
| `TRUST_PROXY` | yes on Render | Whole number 0 to 5. Use `4` on Render behind the Vercel proxy (see A5). The code default is 1. |
| `COOKIE_SAMESITE` | optional | Defaults to `none` in production |
| `PORT` | no | Set by Render |

---

## Part B: Frontend on Vercel

### B1. How the frontend reaches the API (decided in Phase 6)
The browser only talks to your Vercel site. `client/vercel.json` forwards every `/api/*` request to the
Render backend, and sends all other paths to `index.html` so refreshing `/dashboard` or `/login` works.

Why: Vercel (`vercel.app`) and Render (`onrender.com`) are different sites, so a login cookie set by Render
would be a third-party cookie. Safari and every iPhone browser block those, which would break sign-in. Through the
proxy the cookie belongs to the Vercel domain and works everywhere. Requests are also same-origin, so the
browser skips the CORS preflight round trip.

`vercel.json` contains the Render address (`https://algoforge-api-fm1c.onrender.com`). If that address ever
changes, edit the `destination` line.

### B2. Vercel environment variables
| Variable | Value |
|---|---|
| `VITE_API_URL` | **Leave unset or empty** (proxy mode). Set it only to call a backend directly, which breaks login in Safari. |
| `VITE_GOOGLE_CLIENT_ID` | Your Google OAuth Web client ID (public, not a secret) |

Vite bakes `VITE_*` values in at build time, so change them and **redeploy**. Never put backend secrets in a `VITE_` variable.

### B3. Render settings that go with the proxy (done in Phases 7 and 9)
| Render variable | Value |
|---|---|
| `CLIENT_URL` | Your exact Vercel address, e.g. `https://your-app.vercel.app` |
| `COOKIE_SAMESITE` | `lax` (the cookie is now same-site, which is also safer against CSRF) |
| `TRUST_PROXY` | `4` (measured behind Vercel; steps in A5 to re-check) |

### B4. Local checks
```powershell
cd client
npm ci
npm test          # api client tests
npm run build     # production build into dist/
npm run preview   # serves the build on :4173, proxying /api to localhost:5000
```

### B5. Test the frontend against the live backend (before Vercel exists)
This proves the React app, the Render API and Atlas work together, using your own computer as the "frontend host".

1. **Render > algoforge-api > Environment:** set `CLIENT_URL` to
   `https://algoforge-placeholder.vercel.app,http://localhost:5173`
   (comma-separated, no spaces needed). Save and wait for the restart. This is **temporary**: remove the
   `localhost` part once the Vercel site is live (Phase 8). The server logs a warning while it is there.
2. **Create `client/.env.local`** (git-ignored) with one line, using your real Render address:
   ```
   DEV_API_TARGET=https://algoforge-api-fm1c.onrender.com
   ```
3. Run the app:
   ```powershell
   cd client
   npm ci
   npm run dev
   ```
   Open http://localhost:5173 (use Chrome, Edge or Firefox: Safari rejects `Secure` cookies on plain http).
4. Checklist:
   - Home page "System status": API `ok`, database `connected`.
   - Create an account, and you land on the dashboard.
   - Refresh the dashboard: you stay signed in.
   - Sign out, then sign in again.
   - Wrong password shows "Incorrect email or password".
   - DevTools > Application > Cookies shows `af_token` with HttpOnly checked.
   - Atlas > Browse Collections > `algoforge.users`: your user exists and `passwordHash` starts with `$2`, so no plain-text password is stored.
   - The first request after Render has been idle can take up to a minute. That is the free plan waking up.
5. To go back to a local API, delete the `DEV_API_TARGET` line.

---

## Part C: Google sign-in on production

The app uses the Sign in with Google **popup** button: Google returns a signed ID token to the page's JavaScript, the page
sends it to `/api/auth/google`, and the server verifies it against `GOOGLE_CLIENT_ID`. So Google only needs your site's
**address (Authorized JavaScript origin)**. **No redirect URI and no client secret are needed**; never put a client secret anywhere in this project.

### C1. Create the project and consent screen
1. https://console.cloud.google.com > create a project (e.g. `AlgoForge`).
2. Menu > **Google Auth Platform** > **Get started**. App name `AlgoForge`, your support email, Audience **External**, your contact email > Create.

### C2. Create the Web client
**Clients > Create client** > Application type **Web application** > name `AlgoForge web`.
- **Authorized JavaScript origins** (scheme + host only, no path, no trailing slash):
  - `https://algoforge-bay.vercel.app`
  - `http://localhost:5173` (local development)
  - `http://localhost`
- **Authorized redirect URIs:** leave empty.

Create, then copy the **Client ID** (ends with `.apps.googleusercontent.com`). Changes to origins can take a few minutes to apply.

### C3. Let any Google account sign in
**Audience** page: while the publishing status is *Testing*, only accounts you add as test users (maximum 100) can sign in.
Click **Publish app** so the status is *In production*. Sign-in that only asks for basic identity (email, profile) is not
supposed to need Google's verification review; the console tells you if it does.

### C4. Set the Client ID in three places
| Where | Variable | Then |
|---|---|---|
| Render > Environment | `GOOGLE_CLIENT_ID` | Save (restarts) |
| Vercel > Settings > Environment Variables | `VITE_GOOGLE_CLIENT_ID` | **Redeploy** (Deployments > ... > Redeploy), because Vite bakes it in at build time |
| Local `server/.env` and `client/.env` | both names | Restart `npm run dev` |

The two values must be identical, or the server answers "Google sign-in failed".

### C5. Test
1. Open the live site > **Continue with Google** > pick an account. You land on the dashboard.
2. Dashboard shows `Sign-in methods: google`. In Atlas the user has a `googleId`.
3. Sign out. Create a password account with the **same email**; the account is linked (`google, password`).

### Troubleshooting
| Symptom | Cause |
|---|---|
| No Google button, or text "isn't configured" | `VITE_GOOGLE_CLIENT_ID` missing or Vercel was not redeployed |
| Popup says "origin_mismatch" or "origin is not allowed" | The site's exact address is not in Authorized JavaScript origins (check `https`, no trailing slash), or wait a few minutes |
| "Google sign-in failed" on the site | `GOOGLE_CLIENT_ID` on Render differs from the frontend's |
| "Access blocked: app not verified" or only some accounts work | Audience is still *Testing*: publish the app or add test users |

---

## Part D: Production test checklist (Phase 10)

Run after every deployment that touches auth or the proxy. "Result" is what was observed on the live site on 2026-12-20.

| # | Check | Expected | Result |
|---|---|---|---|
| 1 | `/api/health` through Vercel | `status ok`, `db connected` | Pass (about 62 ms to Atlas) |
| 2 | Open `/login` | Page and Google button render | Pass |
| 3 | Open `/dashboard` signed out | Redirect to `/login` | Pass |
| 4 | `GET /api/auth/me` signed out | 401 `Not signed in`, `Cache-Control: no-store` | Pass |
| 5 | Login with an empty body | 400 with field errors | Pass |
| 6 | Register with bad email and weak password | 400 with all four messages | Pass |
| 7 | `POST /api/auth/google` with no token | 400 | Pass |
| 8 | Unknown `/api/...` path | 404 JSON | Pass |
| 9 | Security headers | HSTS, `nosniff`, `X-Frame-Options: DENY`, no `X-Powered-By` | Pass |
| 10 | Rate-limit address (`/api/debug/ip` with `DEBUG_CLIENT_IP=1`) | `ip` is your own public IP with `TRUST_PROXY=4` | Pass |
| 11 | `Origin` header reaches the server through Vercel | Your Vercel address | Pass |
| 12 | Sign up, sign out, sign in with a password account | Works, cookie is first-party | Reported working by the project owner |
| 13 | Google sign-in on the live site | Dashboard shows `google` | Needs the owner's Google account: do it by hand |
| 14 | `/api/debug/ip` is gone | "Route not found" | **Failed at test time: `DEBUG_CLIENT_IP` was still set on Render. Delete it.** |

### Cleanup of test accounts
Accounts created while testing stay in Atlas. Delete them: Atlas > Browse Collections > `algoforge` > `users`, filter by the test email, delete the document.

### Things that are normal
- First request after 15 idle minutes takes up to about a minute (Render free plan). The site shows a "server is waking up" hint.
- Unknown page addresses return HTTP 200 with the app's own "not found" page, because the site is a single-page app.
- Two moderate `npm audit` notes about `uuid` (through `google-auth-library`) are known and accepted; they only matter if a buffer is passed to `uuid`.

---

## Part E: Every file changed for deployment

| File | Why |
|---|---|
| `render.yaml` (new) | Render Blueprint: service, region, health check, env vars without secrets |
| `DEPLOYMENT.md` (new) | This guide |
| `client/vercel.json` (new) | `/api` proxy to Render, SPA fallback, security headers, asset caching |
| `client/tests/api.test.mjs` (new) | Tests for the API client |
| `client/package-lock.json`, `server/package-lock.json` (new) | Reproducible installs (`npm ci`) |
| `server/scripts/smoke-test.js` (new) | `npm run smoke` against the real database |
| `server/src/middleware/origin.js` (new) | CORS allow-list from `CLIENT_URL` and cross-site request guard |
| `server/src/index.js` | `PORT`/`0.0.0.0`, env validation, start listening before DB, graceful shutdown |
| `server/src/app.js` | `/health`, `TRUST_PROXY`, no-store on auth, off-by-default IP diagnostic |
| `server/src/config/db.js` | Pool settings, retry with backoff |
| `server/src/utils/token.js` | Cookie `SameSite` and `Secure` rules for production |
| `server/package.json` | Engines, `start`, `smoke`, upgraded dependencies (Mongoose 9, zod 4) |
| `server/.env.example`, `client/.env.example` | Placeholders only |
| `client/src/lib/api.js` | Same-origin base URL, retries for cold starts, friendly errors |
| `client/src/main.jsx`, `client/src/components/ProtectedRoute.jsx` | Warm-up ping and "server is waking up" hint |
| `client/vite.config.js` | Dev and preview proxy, `DEV_API_TARGET` |
| `client/package.json` | Engines, `test` script |

---

## Part F: Code execution (Phase D, OnlineCompiler.io)

Run, Submit and custom-input runs send your code to OnlineCompiler.io, a hosted sandbox. The API server never runs user code. Everything about the provider lives in `server/src/exec/providers/onlinecompiler.js`.

### F1. Get a key and set it on Render

1. Create an account at onlinecompiler.io and open its **API Keys** page. Create a **REST API key**. Do not use a key from the Widgets page: those are for browser embeds and are rejected by the REST API.
2. Render dashboard, your service, **Environment**, add `ONLINECOMPILER_API_KEY` with the key. Save. Render restarts the service.
3. Never put the key in the code, in `render.yaml`, in a `VITE_` variable or in chat. If it is ever exposed, delete it on the provider's page and create a new one.

| Variable | Needed | Default | Meaning |
|---|---|---|---|
| `ONLINECOMPILER_API_KEY` | yes | none | Without it Run and Submit answer 503 `exec_not_configured` |
| `ONLINECOMPILER_BASE_URL` | no | `https://api.onlinecompiler.io` | Only if the provider moves its API |
| `EXEC_USER_DAILY_LIMIT` | no | 100 | Runs and submits per user per UTC day |
| `EXEC_GLOBAL_DAILY_LIMIT` | no | 3000 | Across all users per UTC day (3000 a day is about 90,000 a month) |
| `EXEC_BURST_PER_MIN` | no | 6 | Requests per user per minute |
| `EXEC_RUN_TIME_SEC` / `EXEC_SUBMIT_TIME_SEC` | no | 5 / 10 | Time limit sent to the provider |
| `EXEC_MEMORY_MB` | no | 256 | Memory limit sent to the provider |

`ONLINECOMPILER_API_HOST` is not used: this provider needs no host header.

### F2. MongoDB

Two new collections are created automatically, nothing existing changes:

- `exec_usage`: daily counters, unique on (key, day), with a TTL so old days disappear.
- `submissions`: verdict history (no code), newest 20 per user and problem, expires after 90 days.

The server creates their indexes on first use. `npm run seed` also creates them, which is the clean way to do it once from your machine.

### F3. Local testing

```powershell
cd server
npm test                    # runs the real-runtime tests too when g++, python and node are installed; skips what is missing
npm run seed                # creates the new indexes in Atlas
npm run smoke:problems      # real MongoDB: quota atomicity under concurrency, history trimming, indexes
```

To try the real provider locally, put `ONLINECOMPILER_API_KEY=...` in `server/.env`, run `npm run dev` in `server` and `npm run dev` in `client`, sign in, and open a problem.

### F4. Live test checklist (do this once after setting the key)

Sign in on the deployed site, open **Pair With Target Sum**, and for each of **C++, Python and JavaScript**:

1. Starter code, press **Run**: expect "Wrong answer" or an empty-result error, not a server error.
2. Paste a correct solution, **Run**: all examples pass, time and memory are shown.
3. **Submit**: Accepted, a green history row, and the problem shows Solved in the library.
4. Add a deliberate syntax error, **Run**: Compilation Error with a readable message and the right line number.
5. Make it crash (index out of range, or null pointer in C++): Runtime Error, and the other results are kept.
6. Add an infinite loop, **Run**: Time Limit Exceeded within about 5 seconds.
7. **Custom input**: type `[[1,5,9], 14]` and get `[1,2]`.
8. Sign out and press Run: you are asked to sign in. In the browser's Network tab, check that no request or response contains your API key or any hidden test input.

If step 4 or 6 shows the wrong verdict, send me the line from the Render logs that starts with `[exec]`: the provider's exact status text is the one thing I could not confirm without a real key.

### F5. When something goes wrong

| Symptom | Cause and fix |
|---|---|
| 503 `exec_not_configured` | `ONLINECOMPILER_API_KEY` missing or blank on Render |
| 503 `exec_unavailable`, Render log `kind=auth` | Wrong key type or key deleted. Create a new REST key |
| 503 `exec_busy` | Provider rate limit. Wait the number of seconds shown |
| 429 `quota_user` / `quota_global` | Your daily limits. They reset at midnight UTC (5:30 am IST) |
| 429 `exec_in_progress` | A previous run is still going. Wait for it |
| Log `kind=rate_limited` with no Retry-After | The provider's monthly allowance is spent |

---

## Part G: AI hints (Gemini)

The AI tutor needs one environment variable. Without it the tutor panel says it isn't switched on and everything else keeps working.

### G1. Get a key and set it on Render

1. Open Google AI Studio and create an API key.
2. In the Render dashboard, open the service, go to **Environment**, and add `GEMINI_API_KEY` with the key. Save. Render restarts the service.

Don't put the key in the repo, in `client/.env` or in any `VITE_` variable. Only the server uses it.

| Variable | Needed | Default | Meaning |
|---|---|---|---|
| `GEMINI_API_KEY` | yes | none | Without it the API answers 503 `ai_not_configured` |
| `AI_MODEL` | no | `gemini-flash-lite-latest` | Change it if your key can't use the default. AI Studio lists the available models |
| `AI_USER_DAILY_LIMIT` | no | 20 | Requests that read the student's code, per user per UTC day |
| `AI_GLOBAL_DAILY_LIMIT` | no | 300 | Same, for the whole site |
| `AI_BURST_PER_MIN` | no | 4 | Requests per user per minute |

Generic hints (the ones that don't include the student's code) are stored in MongoDB after the first request and reused, so they don't use up the daily limits.

On Gemini's free tier, Google may use prompts to improve its products. That includes a student's code when they choose "tailor the hint to my code". If that matters to you, link a billing account to the project.

### G2. New collections

Created automatically on first use:

- `ai_usage`: daily counters per user and for the whole site, removed by a TTL index.
- `ai_hint_cache`: the shared generic hints, removed after 30 days.

### G3. Live checks

1. Signed out: open a problem, expand **AI tutor**. It should ask you to sign in.
2. Signed in: press **Nudge**. A short hint should appear. Pressing it again for the same problem should return instantly (cached).
3. Tick "Tailor the hint to my current code" and press **Stronger hint**. The counter under the panel should drop by one.
4. Submit a wrong solution, then press **Why is my code failing?**.

### G4. When something goes wrong

| Symptom | Likely cause |
|---|---|
| "The AI tutor is not switched on" | `GEMINI_API_KEY` missing or blank on Render |
| "temporarily unavailable" every time | Wrong key, or a model name your key can't use. Check `AI_MODEL`, then the Render logs for a line starting with `[ai] provider failure` (it shows the failure kind, never the key) |
| "busy right now" | Gemini is rate limiting you. Free-tier limits are low; wait a minute |
| "used today's AI hints" | The per-user daily limit. It resets at midnight UTC |

---

## Part H: Dashboard

The dashboard needs no setup. It reads the `progress` and `submissions` collections through `GET /api/progress/stats`. Streaks and the calendar only cover the last 90 days, because submission history expires after that.

---

## Part I: Speed and checking the live site

### I1. Why the first load can take several seconds

Render's free plan stops the service after about 15 minutes without traffic. The next request has to wait while it starts again, usually 20 to 50 seconds for the very first call and a few seconds for the pages that follow. Once it's awake, the problem list should answer in well under a second.

Three things reduce this:

1. **GitHub Actions ping.** `warm.yml` calls `/api/health/live` every 10 minutes. The file is kept in `deploy/`, so move it into place once (tools can't write into `.github/` for you): `Move-Item deploy\warm.yml .github\workflows\warm.yml`, then commit and push. After that it needs no setup. GitHub runs scheduled jobs on a best-effort basis, so a run can be a few minutes late and the service may still sleep now and then. To point it at a different URL, add a repository variable named `API_LIVE_URL`.
2. **An uptime monitor (optional, more reliable).** Create a free monitor at UptimeRobot or a similar service, type HTTPS, URL `https://algoforge-api-fm1c.onrender.com/api/health/live`, interval 5 minutes. A free instance that is awake all month uses about 744 of Render's 750 free hours, which is fine for one service.
3. **Edge caching.** The topic list and each problem's page data carry `s-maxage`, so Vercel can serve them without waking Render. The problem list is not cached at the edge, because for signed-in people it includes their solved and attempted marks.

In the browser, lists and problem pages you've seen recently show immediately and refresh in the background, and the code editor starts downloading when you hover a problem or when the list has finished loading.

### I2. Check the live site

From your machine:

```powershell
cd C:\Users\charc\OneDrive\Desktop\ALGOFORGE\server
node scripts/check-deploy.js https://algoforge-bay.vercel.app
```

Every line should say PASS. The first check also shows how long the first call took, which tells you whether Render was asleep. Common failures:

| Failing check | What it usually means |
|---|---|
| Problem library is loaded (total not 220) | The database wasn't re-seeded after the last problems update. Run `npm run seed` from `server` with `MONGODB_URI` pointing at Atlas |
| Database connected | `MONGODB_URI` is wrong on Render, or Atlas Network Access doesn't allow Render |
| Meta can be cached at the edge | The new code isn't deployed yet |
| ... needs sign-in (status not 401) | The route isn't behind `requireAuth`, or the request isn't reaching the API |
| API answers (status 0) | Render is still starting. Wait a minute and run it again |

The script never calls the debug route and never signs in.

### I3. Keys to confirm on Render

| Variable | Feature | If missing |
|---|---|---|
| `ONLINECOMPILER_API_KEY` | Run and Submit | 503 `exec_not_configured` |
| `GEMINI_API_KEY` | AI tutor | 503 `ai_not_configured` |
| `GOOGLE_CLIENT_ID` | Google sign-in | The Google button doesn't work |

On Vercel, `VITE_CLIENT_SECRET` should not exist. Only the Google client ID (`VITE_GOOGLE_CLIENT_ID`) belongs in the frontend.

## Part J: Hardening notes

**Sign-in and accounts.** Registering with an email that already belongs to a Google account is refused with a message to use Google instead. Nothing proves the person registering owns that email, so a password is never added to an existing Google account. If someone signs in with Google on an account that has a password, the password is removed at that moment, because it could have been set by somebody who did not own the email. That account then signs in with Google only.

**Indexes.** Production runs with autoIndex off, so indexes are created on purpose. After deploying this change, run this once from the `server` folder with `MONGODB_URI` set to the Atlas string in your local `.env`:

```
npm run seed
```

It only creates indexes that are missing (including the unique email and Google id indexes on users and the expiry indexes on the usage and hint cache) and does not delete or overwrite data.

**Rate limits.** Every route has a per-IP ceiling of 300 requests a minute, on top of the stricter limits on auth, reads, execution and AI. `/health` and `/api/health/live` are exempt so uptime pings are never blocked. `GLOBAL_RATE_LIMIT` changes the number without a code change. Only failed logins count towards the login limit.

**Crashes.** An uncaught exception is logged and the server shuts down cleanly, so Render restarts it. The React app has an error boundary that shows a reload button instead of a blank page.

**Backups.** Atlas free clusters have no automatic backups, and accounts and progress exist in one copy. From the `server` folder:

```
npm run backup
```

It writes `backups/algoforge-<date>.json` at the project root with users (no password hashes), progress and submissions. It only reads. The folder is in `.gitignore` because the file contains emails, so keep it private. Running it weekly is a reasonable habit. The problem library does not need a backup because `npm run seed` rebuilds it from the repo.

**Rollback.** Render keeps previous deploys: Dashboard, the service, Events, then Rollback on an earlier deploy. Vercel does the same under Deployments, Promote to Production. Git history is the third fallback (`git revert <commit>` then push).
