# AlgoForge

A site for practising data structures and algorithms. You pick a problem, write a solution in C++, Python or JavaScript, run it against the examples, and submit it to be checked against hidden tests. There's also a step-by-step visualizer for common algorithms, a dashboard that tracks your progress, and an AI tutor that gives hints without handing over the answer.

Stack: React 19 and Vite on the client, Node 22 and Express 5 on the server, MongoDB (Mongoose) for data. Code runs on OnlineCompiler.io, and hints come from Google Gemini.

Live: https://algoforge-bay.vercel.app

## What's in it


- **220 problems** across 13 topics (63 easy, 113 medium, 44 hard). Each has a description, constraints, examples, hints, and an approach with complexity notes. Browsing and reading are open to everyone.
- **Code editor** (Monaco) with starter code for C++, Python and JavaScript. Drafts are saved in the browser.
- **Run and Submit.** Run checks your code against the examples, or against an input you type yourself. Submit checks it against the hidden tests and gives a verdict: accepted, wrong answer, time limit, runtime error or compile error. Hidden tests never leave the server.
- **Visualizer** with 14 algorithms: five sorts, linear and binary search, BFS, DFS, BST insertion and four tree traversals. You can step through, pause, change the speed and enter your own input.
- **Dashboard** with solved counts by difficulty and topic, your current and longest streak, a 12-week practice calendar, recent submissions, topics you struggle with, and a suggested next problem.
- **AI tutor** on every problem page. Three hint levels, plus "why is my code failing?". It's told never to write a full solution, and the server removes any long code block from its replies.
- **Accounts** with email and password, or Google sign-in.

## How it's put together

```
Browser  ->  Vercel (React app, proxies /api/*)  ->  Render (Express API)  ->  MongoDB Atlas
                                                           |
                                                           +-> OnlineCompiler.io  (runs submitted code)
                                                           +-> Google Gemini      (hints)
```

The API never runs user code itself. Submitted code is wrapped in a small driver, sent to the compiler service, and the output is compared with the expected answers on the server. Because Vercel proxies `/api/*`, the login cookie belongs to the same site as the page.

## Roadmap

| Phase | What | Status |
|---|---|---|
| 1 | Foundation: API, database connection, health checks, React shell | Done |
| 2 | Accounts: email/password and Google, JWT in an httpOnly cookie | Done |
| 3 | Problem library, editor, Run and Submit, submission history | Done |
| 4 | Algorithm visualizer | Done |
| 5 | AI hints (Gemini) | Done |
| 6 | Dashboard and progress tracking | Done |
| 7 | Deployment and performance tuning | Done |

## Run it locally

You need Node 22 and a MongoDB database (a free Atlas cluster is fine).

```bash
# API
cd server
cp .env.example .env     # fill in MONGODB_URI, JWT_SECRET and, if you want them, the optional keys
npm install
npm run seed             # loads the 220 problems and creates the indexes
npm run dev              # http://localhost:5000/api/health

# client, in a second terminal
cd client
cp .env.example .env     # VITE_GOOGLE_CLIENT_ID if you want Google sign-in
npm install
npm run dev              # http://localhost:5173
```

Optional keys, all in `server/.env`. Without them the matching feature just reports that it isn't set up and the rest of the site works:

| Variable | Feature |
|---|---|
| `GOOGLE_CLIENT_ID` | Sign in with Google |
| `ONLINECOMPILER_API_KEY` | Run and Submit |
| `GEMINI_API_KEY` | AI tutor |

Never commit `.env`. On Render and Vercel, set these in the dashboard instead.

## Tests

```bash
cd server && npm test     # API, problem data, drivers, quotas, AI and stats
cd client && npm test     # API client, visualizer engine, dashboard helpers
```

The server tests that compile C++ need a g++ with C++20 support, and the Python ones need Python 3. Some of those tests are sensitive to the local toolchain, and they can fail on a machine with an old compiler even when the code is fine.

## Working on the problem library

Problems are written as small JS files in `server/data/src/`. Each one holds the statement, a reference solution, a brute-force solution and a hidden-test generator. The build script runs both solutions on every generated test and refuses to continue if they disagree.

```bash
cd server
npm run build:problems    # regenerates data/problems.json
npm run check:problems    # fails if problems.json is out of date
npm run seed              # pushes it to MongoDB
```

The full design is in [docs/problem-library-spec.md](docs/problem-library-spec.md).

## Checking a live deployment

```bash
cd server
node scripts/check-deploy.js https://your-site.vercel.app
```

It sends ordinary requests and reports pass or fail for each check: the API and database are up, all 220 problems are loaded, hidden tests aren't in any response, sign-in-only routes refuse signed-out requests, and response times for the first (possibly cold) and second call. It creates nothing and needs no account.

## Limits

| What | Default |
|---|---|
| Runs and submits | 100 per user per day, 3000 per day for the whole site |
| AI requests that read your code | 20 per user per day, 300 per day for the whole site |
| Generic AI hints | Cached after the first request, so they cost nothing and don't count |
| Submission history | Verdicts only (never code), newest 20 per problem, kept 90 days |

All of these can be changed with environment variables. They're listed in `server/.env.example`.

## Deployment

The app runs on Vercel (client), Render (API) and MongoDB Atlas. [DEPLOYMENT.md](DEPLOYMENT.md) has the full setup, the environment variables and a checklist for testing the live site.

Render's free plan sleeps after about 15 idle minutes, which makes the first request slow. `deploy/warm.yml` pings the API every 10 minutes to keep it awake; move it to `.github/workflows/` to turn it on.

Atlas pauses free clusters that have no connections for 30 days. `.github/workflows/keepalive.yml` connects every few days to prevent that. It needs a `MONGODB_URI` secret in the repo's Actions settings. GitHub turns off scheduled workflows after 60 days without a commit, so if the repo goes quiet, re-enable it from the Actions tab.

## Project layout

```
server/
  src/app.js, index.js       app setup and startup
  src/routes, controllers    HTTP layer (auth, problems, progress, execute, submissions, ai)
  src/services               catalog cache, progress, quotas, history, stats, seeding
  src/exec                   code wrapping, drivers, runner, verdicts, compiler providers
  src/ai                     prompt building, Gemini provider
  src/models                 Mongoose schemas
  data/src                   problem sources; data/problems.json is generated
  scripts                    build-problems, seed, check-deploy, smoke tests, keepalive
  tests                      node:test suites
client/
  src/pages                  Home, Login, Register, Problems, ProblemDetail, Visualize, Dashboard
  src/components             editor, result panel, AI tutor, visualizer and dashboard widgets
  src/lib                    API wrapper, visualizer engine, small helpers
docs/problem-library-spec.md
DEPLOYMENT.md
```
