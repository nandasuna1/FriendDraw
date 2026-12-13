---
agent: agent
description: Slice 0, the walking skeleton
---
Build the walking skeleton for FriendDraw. No product features yet.
Follow the stack and structure in copilot-instructions.md.

Work in the steps below. After each step: run the checks that exist so far,
fix failures, give a one-line summary, and STOP. Wait for me to say "next".

Step 1: Workspace
- Root package.json with npm workspaces: client, server.
- Root tsconfig base (strict). ESLint (flat config) for the whole repo.
- .gitignore: node_modules, dist, logs/, *.db, playwright-report, test-results.
- Root scripts: lint, typecheck, test, e2e, dev (runs client and server together).

Step 2: Server
- Fastify app in server/, listening on port 3000.
- GET /api/health returns { "status": "ok" }.
- pino logger writing JSON to logs/app.log (create the folder if missing)
  and logging every request.
- Log "server started" on boot.
- One Vitest test for /api/health using Fastify inject.

Step 3: Client
- Vite + React + TypeScript in client/, dev port 5173.
- Proxy /api to http://localhost:3000.
- Home page with the title "FriendDraw" and two buttons:
  "Create a draw" and "Enter a room code". Buttons do nothing yet.
- The page also shows the result of /api/health as small text
  (proves client and server are connected).

Step 4: Browser test
- Playwright in e2e/, Chromium only.
- playwright.config starts the app through its webServer option.
- One test, named "S0: home loads": it checks the title, both buttons,
  and the health text.
- Script e2e runs it.

Step 5: Agent tooling
- .vscode/mcp.json with the Playwright MCP server (npx @playwright/mcp@latest).
- Open the running app through it, confirm the home page renders,
  and confirm logs/app.log has request entries.

Step 6: CI
- .github/workflows/ci.yml: checkout, Node 22 with npm cache, npm ci, lint,
  typecheck, test, install Playwright Chromium, e2e.
- Run all root scripts locally one final time to confirm they pass.

Rules for this slice:
- Only add dependencies that the steps need.
- No database yet. No SSE yet. No room logic.
- Don't create README or extra docs.