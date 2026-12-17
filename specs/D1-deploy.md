# Spec: FriendDraw Deploy (D1)

## Goal
Make FriendDraw reachable on the internet at one URL, with data that survives restarts and an automatic deploy when CI passes on `main`.

## Users
- Friends: open the URL and use the app, nothing to install.
- Me (the developer): merge to `main` and see it live without manual steps.

## Scope
- In:
  - One server that serves both the API and the built React app.
  - Dockerfile, Fly.io config, one persistent volume for SQLite.
  - Production logs readable from Fly.
  - Deploy job in GitHub Actions after CI passes on `main`.
  - A smoke test against the live URL after each deploy.
- Out:
  - Vercel or any second host.
  - Custom domain, HTTPS beyond Fly's default `*.fly.dev`.
  - Multiple machines, regions, or scaling.
  - Staging environment.
  - Monitoring, alerts, analytics.
  - Any change to product behavior from S1.

## Assumptions
- Host: Fly.io, one machine, one 1 GB volume, region `gru` (São Paulo).
- One URL means no CORS and no `VITE_API_URL`. The client keeps using relative `/api` paths.
- SQLite and SSE connections live in one process, so there must never be more than one machine.
- - Fly app name: friend-draw. Already created, with a volume named `data` in `gru`. Do not create or destroy Fly resources.
- Run exactly one machine.

## Behaviors

### D1: One URL serves app and API
- Given: the production build is running.
- When: I open `/` in a browser.
- Then: the React home page loads, and `/api/health` on the same origin returns `{ "status": "ok" }`.

### D2: Refresh and direct links work
- Given: the app is running in production mode.
- When: I open or refresh a client route directly (for example `/room/ABC123`).
- Then: the React app loads and shows that route, not a 404.
- And: an unknown `/api/...` path returns a JSON 404, not the HTML page.

### D3: Data survives a restart
- Given: a room exists with at least 2 people.
- When: the machine is restarted or a new version is deployed.
- Then: the room and its people are still there, and the waiting room reconnects automatically.

### D4: Live updates work on the internet
- Given: two browsers are in the same waiting room on the live URL.
- When: one of them joins or the creator starts the draw.
- Then: the other browser updates within 2 seconds, without a refresh.
- And: the connection is not cut by the host while the room is idle.

### D5: Deploy happens only after green CI
- Given: a commit lands on `main`.
- When: the `ci-pass` job succeeds.
- Then: a deploy job builds and releases that commit to Fly.
- And: if CI fails, nothing is deployed.

### D6: A bad deploy doesn't go live
- Given: a deploy is in progress.
- When: the new version fails its health check (`/api/health`).
- Then: Fly keeps serving the previous version, and the deploy job fails.

### D7: Production logs are visible
- Given: the app is live.
- When: I run `fly logs`.
- Then: I see the same JSON events as `logs/app.log` locally (room created, joined, draw started, errors).

## Data
- Database file: `/data/app.db` on the Fly volume. Path comes from the `DB_PATH` env var.
- Config comes only from env vars: `PORT` (3000), `HOST` (0.0.0.0), `DB_PATH`, `NODE_ENV`.
- Secrets: `FLY_API_TOKEN` (GitHub repo secret). Never committed.

## Build order
Each slice is usable on its own and ends with green CI. Slice numbers continue from S1.
1. [x] Single server: Fastify serves `client/dist` with SPA fallback, JSON 404 for `/api`, production `build` and `start` scripts, pino also logs to stdout in production. Covers D1, D2, D7 (locally).
2. [x] Container: Dockerfile (multi-stage, builds `better-sqlite3`), `DB_PATH` from env, runs locally with a mounted folder. Covers D3 (locally).
3. [x] First deploy: `fly.toml` (one machine, volume at `/data`, health check, internal port 3000), manual `fly deploy`. Covers D3, D4, D6 on the live URL.
4. [x] Deploy pipeline: deploy job in `ci.yml` after `ci-pass`, only on `main`, plus a smoke test that calls the live `/api/health`. Covers D5.
5. [x] Live check: Playwright test that runs against the live URL (two browsers, join, start draw). Covers D4 end to end.

## Open questions
- No open questions

## Manual steps (not for the agent)
- Create the Fly account and run `fly auth login`.
- Run `fly launch --no-deploy` and `fly volumes create data --size 1 --region gru`.
- Create a Fly deploy token and add it as the `FLY_API_TOKEN` secret on GitHub.

## Decisions
- Host: Fly.io.
- Only the CI deploy job runs `fly deploy`. The agent never deploys.
- `min_machines_running = 1` (always on).