# AlgoForge: DSA Problem Library and Code Runner (specification v2)

Status: this was the design document for the library and code runner. It has been built. Two things changed on the way: the hosted compiler is OnlineCompiler.io instead of Judge0, and the library stopped at 220 problems instead of 300. Where the text below says otherwise, the code is right.
Three architecture decisions are confirmed and built in (section 1).

## 0. Ground rules

- Extend the existing app. Reuse `requireAuth`, the `api.js` client, `AuthContext`, the CSS variables and the nav. Do not rebuild unrelated parts.
- **Debug API: do not delete, modify, disable, replace, reconfigure or test it.** This covers the existing routes, `DEBUG_CLIENT_IP`, and everything around them.
  - Mounting the new routers needs one inserted line in `server/src/app.js`, placed away from the debug block.
  - Before and after the change, hash the debug block (`app.js` lines between the `TEMPORARY diagnostic` comment and `app.use(notFound)`) and report that it is byte-identical.
  - No cleanup commands that could touch it (no `git clean`, no bulk deletes). Local tests boot the app with the debug variable unset and never request the debug paths.
- No new dependency unless listed here. Client: `@monaco-editor/react`. Server: none expected.
- Phase by phase. Each phase ends with a report and waits for approval.

## 1. Confirmed decisions

### 1.1 Provider-neutral execution

All provider-specific code lives in `server/src/exec/providers/`. The rest of the app only sees this interface:

```
ExecutionProvider {
  name: string
  isConfigured(): boolean
  languages(): { cpp: id, python: id, javascript: id }
  execute({ language, source, stdin, limits }) -> {
    status: 'ok' | 'compile_error' | 'runtime_error' | 'time_limit' | 'memory_limit' | 'internal_error',
    stdout, stderr, compileOutput, timeMs, memoryKb
  }
}
```

- `judge0.js` is the first implementation. It supports a hosted key (RapidAPI headers) and a self-hosted URL (`X-Auth-Token`), chosen by environment variables. Switching to a self-hosted server or a different provider is a configuration or one-file change.
- `EXEC_PROVIDER` unset or missing credentials: Run and Submit return `503 {code: "exec_not_configured"}` and the UI shows "Code execution isn't configured". Execution is never faked.
- Free-tier reality: Judge0's free RapidAPI plan has a hard limit of 50 submissions per day. The design uses one provider call per click (section 2.3) and a global daily cap (section 4) so the quota can't be burned by accident.
- Language IDs are looked up from the provider's `/languages` list when the server starts, and are not hardcoded. The hosted Judge0 CE runs old runtimes (about Python 3.8, Node 12, GCC 9). Drivers must stay compatible with them: no `??`, no `?.`, no `match`, no `list[int]` annotations at runtime. This is checked against the real language list in Phase D.
- Credentials exist only as environment variables on Render (section 7). Never in code, the frontend, git or logs.

### 1.2 LeetCode-style function problems

Users write a function, not a program that reads stdin. Each problem defines:

- **Signature metadata (the single source of truth):** function name, parameter names and types, return type, class wrapper (`Solution`).
- **Per-language starter templates** (C++, Python, JavaScript), generated from the signature so they can't drift.
- **Input schema and expected output type**, plus a comparison mode (section 2.4).
- **Visible sample tests** and **hidden tests**.

Supported types: `int`, `long`, `double`, `bool`, `string`, `char`, `int[]`, `long[]`, `double[]`, `string[]`, `bool[]`, `int[][]`, `char[][]`, `string[][]`, `ListNode`, `TreeNode`.
- A `ListNode` is passed as a JSON array of values.
- A `TreeNode` is passed as a level-order array with `null` for gaps.
- Graphs use `int[][]` edge or adjacency lists. There is no graph node class.
- "Modify in place" problems declare which argument is checked after the call.

### 1.3 Authentication and quotas

| Action | Signed out | Signed in |
|---|---|---|
| Browse and filter problems | Yes | Yes |
| Read description, examples, constraints | Yes | Yes |
| View hints | Yes (confirmed) | Yes |
| View approach explanation, time and space complexity | Yes (confirmed) | Yes |
| Write code in the editor | Yes (draft kept in the browser) | Yes |
| Run Code | **No** | Yes |
| Submit Solution | **No** | Yes |
| Save progress, solved status, stats | **No** | Yes |

Enforcement is on the backend: `requireAuth` on `/api/exec/*` and `/api/progress/*`. The frontend only mirrors it (a signed-out Run click shows "Sign in to run code"). Quotas and rate limits are in section 4 and are all server-side.

## 2. Execution design

### 2.1 Flow

```
Browser --(code, language, slug)--> API (auth, rate limit, quota)
API: load problem + tests from MongoDB (hidden tests stay server-side)
API: compose  [language prelude] + [user code] + [language driver + generated glue]
API: stdin = JSON lines of test INPUTS only (no expected outputs)
API --> provider.execute() --> sandbox
sandbox stdout: user prints, then driver result lines between a random per-run marker
API: parse results, compare with expected ON THE SERVER, build verdict
API --> Browser: verdict + per-test results (samples in full, hidden as pass/fail only)
```

### 2.2 Anti-cheating and security rules

- **Expected outputs never enter the sandbox.** The driver reports the actual return values, and the server does the comparing. Code running in the sandbox therefore can't read the answers, even if it inspects its own stdin or source.
- Hidden test inputs and expected values are never sent to the browser. For failed hidden tests the response gives only the test number and status. For samples, the response gives input, expected, actual and stdout.
- Result lines use a random marker generated per run, so user `print` output can't be mistaken for driver output. The marker is stripped from anything shown to the user.
- The Node process never runs user code: no `eval`, no `child_process`, no local compilers.
- Provider limits sent on every call: CPU time, wall time, memory, output size, and network disabled. These are confirmed against the provider's documentation in Phase D.
- Source size cap (20 KB), language allow-list, and problem slug validation with zod.
- Provider errors are mapped to `internal_error` and never leak keys or raw upstream responses.

### 2.3 One provider call per click

The driver runs all test cases in a single execution and flushes one result line per test. This means:
- Run = 1 provider call (sample tests). Submit = 1 provider call (samples + hidden tests).
- If the run hits the time limit, the results flushed so far are kept, so we can say "passed 7, then Time Limit Exceeded on test 8".
- Each test is wrapped in try/catch in the driver, so one runtime error is attributed to its test.
- Hidden test inputs are capped (about 200 KB per problem) to protect Atlas free-tier storage. Speed-sensitive tests use inputs sized to separate fast from slow solutions within that cap.

### 2.4 Comparison modes (server side)

`exact` (default), `float` (tolerance), `unordered` (sort before compare), `unordered_nested` (sort inner and outer), and `inplace:<argIndex>`. Problems whose answers aren't unique are designed with a canonical order, or use one of these modes. Custom per-problem checker code is not allowed.

### 2.5 Language drivers

Three drivers in `server/src/exec/drivers/`: `python.py`, `javascript.js`, `cpp.cpp`. Each:
- reads JSON lines from stdin, builds typed arguments (arrays, strings, `ListNode`, `TreeNode`),
- calls the user's function, converts the result back (lists and trees to arrays),
- prints one JSON result line per test and flushes.

C++ includes a small JSON reader and writer inside the driver, plus generated glue code per problem from the signature (typed argument construction and the function call). Starter templates include the `ListNode` and `TreeNode` definitions where the problem needs them, as LeetCode does. Drivers get unit-tested locally with real compilers and interpreters using reference solutions and deliberately wrong ones, before any provider is involved.

## 3. Data model and MongoDB free-tier rules

Collections (new ones only; `users` is unchanged):

| Collection | Purpose | Notes |
|---|---|---|
| `problems` | Everything shown to users | slug, title, difficulty, topic, tags, order, description, constraints, examples, signature, starters (3 languages), hints, approach, timeComplexity, spaceComplexity, referenceUrl (empty if not certain), contentHash |
| `problem_tests` | Hidden tests, kept apart | slug, comparison mode, tests `[{args, expected}]`. Never returned by any normal query |
| `progress` | Per user and problem | userId, problemSlug, solved, bestStatus, language, lastAttemptAt, attempts. No code, no output |
| `exec_usage` | Quota counters | key (user or global), day, runs, submits. TTL index removes old days |

Indexes:
- `problems`: unique `slug`; `(topic, difficulty, order)`; `(difficulty, order)`; text-friendly lowercase `titleLower` for search.
- `problem_tests`: unique `slug`.
- `progress`: unique `(userId, problemSlug)`; `(userId, solved)`.
- `exec_usage`: unique `(key, day)` and a TTL on a date field.

Rules:
- **Seeding:** `npm run seed` does one `bulkWrite` of upserts keyed by slug. A content hash skips unchanged problems, so a second run writes nothing and creates no duplicates.
- **Reads:** the list returns 20 problems per page with a projection (no description, no starters, no tests). The detail page fetches one problem. Progress for the visible page is one extra query. Total counts are cached in memory and refreshed after seed.
- **Writes:** a Submit does one progress upsert (`$inc` attempts, `$max`-style status rules). Run writes no progress. Each execution costs one quota counter write. Nothing logs executions permanently.
- **Status ranking** for `bestStatus`: Accepted > Wrong Answer > Time Limit Exceeded > Runtime Error > Compilation Error. `solved` becomes true on the first Accepted and never goes back to false.
- Estimated size: about 5 to 10 MB for 300 problems with tests, far below the 512 MB limit.

## 4. Backend quotas and rate limits (server-side only)

All limits are keyed by the **user ID** (not the IP) and applied after `requireAuth`.

| Limit | Default | Mechanism |
|---|---|---|
| Burst | 6 execution requests per minute per user | `express-rate-limit`, memory store (best effort, fine for short windows) |
| In-flight | 1 execution at a time per user | in-memory lock, released in `finally` |
| Per-user daily | 20 runs + submits combined | atomic `exec_usage` update that only increments while under the limit |
| **Global daily** | 40 (to stay under Judge0's free 50) | same atomic counter with key `global` |
| Source size | 20 KB | zod validation |

- The daily counters live in MongoDB, so a Render restart or sleep can't reset them. The counter is reserved before calling the provider and **refunded if the provider itself fails** (not for the user's wrong answers).
- Responses carry remaining quota. Hitting a limit returns `429` with a clear message and reset time.
- Defaults are configurable by environment variables so they can be raised when the provider plan changes.
- Auth endpoints keep their existing limiter, which is unchanged.

## 5. API (all under `/api`, so the Vercel proxy needs no change)

| Route | Auth | Purpose |
|---|---|---|
| `GET /problems?topic&difficulty&q&sort&page&status` | Public (status filter needs sign-in) | Paged list, light fields, progress flags if signed in |
| `GET /problems/:slug` | Public | One problem: description, examples, constraints, starters, hints, approach |
| `GET /problems/meta` | Public | Topic and difficulty counts (cached) |
| `POST /exec/run` | **Required** | Run samples |
| `POST /exec/submit` | **Required** | Run samples + hidden tests, update progress |
| `GET /progress/summary` | **Required** | Solved totals, per-difficulty, per-topic, completion % |
| `GET /exec/status` | Public | `{configured: bool}` so the UI can show the setup message early |

`optionalAuth` is added for the list so signed-in users get their solved flags without making browsing private.

## 6. Frontend

- New pages, lazy-loaded: `/problems` (library) and `/problems/:slug` (problem page). Dashboard shows progress cards. Nav gets a "Problems" link.
- Library: title search, topic, difficulty and solved filters, sort by difficulty or title, pagination, difficulty badges, progress bar. Filters live in the URL so pages are shareable.
- Problem page: description on the left, editor on the right (stacked on mobile), Run and Submit, results panel, expandable hints and approach.
- Editor: Monaco via `@monaco-editor/react`, loaded only on the problem page. Language switch, reset to starter, copy, line numbers, light and dark themes, keyboard shortcuts (for example Ctrl or Cmd + Enter to run). Drafts per problem and language are stored in `localStorage`, never on the server.
- Formatting: Monaco formats JavaScript out of the box. For C++ and Python there is no built-in formatter, so those get auto-indent and bracket handling only.
- Signed out: editing works. Run and Submit show a sign-in prompt. No call reaches the execution endpoints.
- Existing colours, fonts and nav stay. The two-pane page uses a wider scoped container and does not change the global 960px layout.

## 7. Environment variables (set in Render, placeholders only in `.env.example`)

| Variable | Purpose |
|---|---|
| `EXEC_PROVIDER` | `judge0` (unset disables execution) |
| `JUDGE0_BASE_URL` | Hosted or self-hosted base URL |
| `JUDGE0_API_KEY` | Hosted key (secret) |
| `JUDGE0_API_HOST` | Optional, for RapidAPI |
| `JUDGE0_AUTH_TOKEN` | Optional, for a self-hosted server (secret) |
| `EXEC_USER_DAILY_LIMIT`, `EXEC_GLOBAL_DAILY_LIMIT`, `EXEC_BURST_PER_MIN` | Quotas (section 4) |

`render.yaml` gets matching entries with `sync: false` for secrets. No secret is ever put in the client or the repo. If `render.yaml` changes, it is listed in that phase's report.

## 8. Content: 300 problems

- All statements are written originally. Nothing is copied from LeetCode, Striver or other sites. `referenceUrl` is left empty unless I am certain of a correct link.
- Every problem has a reference solution that is run to generate its expected outputs. No expected value is guessed.
- Each problem ships with 3 to 6 hints, an approach explanation, time and space complexity, and C++, Python and JavaScript starters.
- Distribution (totals 300; easy 90, medium 150, hard 60):

| Topic | Easy | Med | Hard | Total |
|---|--:|--:|--:|--:|
| Arrays & Hashing | 14 | 20 | 6 | 40 |
| Strings | 9 | 12 | 4 | 25 |
| Binary Search | 8 | 12 | 5 | 25 |
| Sorting | 5 | 7 | 3 | 15 |
| Two Pointers & Sliding Window | 7 | 9 | 4 | 20 |
| Linked Lists | 7 | 9 | 4 | 20 |
| Recursion & Backtracking | 6 | 14 | 5 | 25 |
| Bit Manipulation | 6 | 7 | 2 | 15 |
| Stacks & Queues | 6 | 10 | 4 | 20 |
| Trees & BST | 9 | 15 | 6 | 30 |
| Heaps & Greedy | 5 | 10 | 5 | 20 |
| Graphs | 5 | 15 | 5 | 25 |
| Dynamic Programming | 3 | 10 | 7 | 20 |
| **Total** | **90** | **150** | **60** | **300** |

## 9. Final confirmed decisions

1. Hints, solution explanations, approaches and time and space complexity are **public**, with no sign-in. They are returned by the public `GET /problems/:slug` endpoint.
2. Editors: C++ and Python get automatic indentation (Monaco's built-in language support). JavaScript gets automatic indentation and formatting (Monaco's built-in JavaScript formatter).
3. No formatter dependencies are added just to claim formatting. Formatters for other languages can be integrated later. The UI must not show a "Format" button for languages that don't support it.
4. Run Code, Submit Solution and progress tracking require sign-in, enforced on the backend.
5. All existing backend functionality, MongoDB optimizations and deployment configuration are preserved. The Debug API is not deleted, modified, disabled or tested (see section 0).

Still true: hidden test inputs reach the sandbox only to run, and expected outputs never do.

## 10. Phases (each needs your approval before the next)

| Phase | Scope |
|---|---|
| B | Models and indexes, signature and type schema, idempotent seed script, public list and detail API, progress API, auth middleware wiring, **20 real problems end to end** |
| C | Library page, problem page, Monaco, filters, progress UI, mobile layout, signed-out behaviour |
| D | Provider interface and Judge0 adapter, three drivers and glue generation, Run and Submit, quotas and rate limits, progress updates. Driver tests with real compilers |
| E to J | Remaining 280 problems in batches of about 50, each verified by reference solutions |
| K | Full verification, final report (files, collections, indexes, counts, languages, provider setup, env vars, tests, credentials needed), debug-block unchanged proof |

## 11. Verification checklist (Phase K)

Frontend build; backend boot; MongoDB connection; seed twice with zero duplicates; pagination and filters; editor behaviour; drivers on all three languages with correct and wrong solutions; compile error, runtime error and timeout handling; hidden tests never present in any response; signed-out requests to run, submit and progress rejected with 401; quota and burst limits enforced server-side; existing auth flows still work; debug block hash unchanged.
