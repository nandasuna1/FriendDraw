---
agent: agent
description: D1 slice 1, run one production server
---
Build D1 slice 1: a single production server serves the React app and API.
Follow the stack and structure in copilot-instructions.md.
Read specs/D1-deploy.md and specs/PLAN.md.

Work in the steps below. After each step: run the checks, fix failures,
give a one-line summary, and STOP.

Step 1: Production server
- Add root production build and start scripts.
- Read config from PORT, HOST, DB_PATH, and NODE_ENV.
- Have Fastify serve client/dist for non-API routes.
- Add SPA fallback for client routes.
- Return a JSON 404 for unknown /api paths.
- Write pino logs to logs/app.log and stdout in production.
- Add health and production-serving unit coverage.

Step 2: Browser and API smoke coverage
- Add a Playwright test for D1 that opens `/` and calls `/api/health`.
- Add coverage that direct client routes render and unknown `/api` paths return JSON.
- Confirm production build and server behavior locally.

Step 3: Final verification
- Run lint, typecheck, test, and e2e.
- Confirm the production server serves the built app and API on one origin.
- Confirm D1, D2, and D7 are covered locally.

Done when:
- One server serves the React app and `/api/health`.
- Refresh/direct client routes work.
- Unknown `/api/...` paths return JSON 404.
- Production logs include JSON events on stdout and in logs/app.log.
- lint, typecheck, test, and e2e pass.
- Slice 1 is marked [x] in specs/D1-deploy.md "Build order".

Out of scope:
- Docker, Fly.io, CI deploy, or live Playwright checks.
- Product behavior changes from S1.
