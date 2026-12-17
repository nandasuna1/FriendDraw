---
agent: agent
description: D1 slice 3, configure first Fly deploy
---
Build D1 slice 3: configure the existing Fly app for one-machine production deployment.
Follow the stack and structure in copilot-instructions.md.
Read specs/D1-deploy.md and specs/PLAN.md.

Work in the steps below. After each step: run the checks, fix failures,
give a one-line summary, and STOP.

Step 1: Fly configuration
- Add fly.toml for app `friend-draw`, internal port 3000, region `gru`, and exactly one machine.
- Mount the existing `data` volume at `/data`.
- Set `DB_PATH=/data/app.db`, `NODE_ENV=production`, `PORT=3000`, and `HOST=0.0.0.0`.
- Configure `/api/health` as the Fly health check.
- Keep `min_machines_running = 1`.
- Do not create or destroy Fly resources.

Step 2: Deploy guard verification
- Confirm the Docker image and Fly config are internally consistent.
- Confirm no deploy command is run by this agent.
- Run lint, typecheck, test, and e2e.

Done when:
- fly.toml targets one `friend-draw` machine and the existing `data` volume.
- Fly health checks hit `/api/health`.
- lint, typecheck, test, and e2e pass.
- Slice 3 is marked [x] in specs/D1-deploy.md "Build order" after CI.

Out of scope:
- Running `fly deploy`.
- Creating Fly resources or secrets.
- Deploy pipeline changes.
