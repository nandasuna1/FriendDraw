---
agent: agent
description: D1 slice 4, add deploy pipeline
---
Build D1 slice 4: deploy to Fly only after CI passes on `main`.
Follow the stack and structure in copilot-instructions.md.
Read specs/D1-deploy.md and specs/PLAN.md.

Work in the steps below. After each step: run the checks, fix failures,
give a one-line summary, and STOP.

Step 1: CI gate
- Add a `ci-pass` job that depends on the existing lint/typecheck/unit/e2e jobs.
- Add a deploy job that depends on `ci-pass`.
- Run the deploy job only for pushes to `main`.
- Use the `FLY_API_TOKEN` GitHub secret and Fly CLI to deploy.
- Do not edit workflow permissions or branch rules beyond deploy requirements.

Step 2: Live smoke test
- After a successful Fly deploy, call `https://friend-draw.fly.dev/api/health`.
- Require `{ "status": "ok" }` with a successful HTTP status.
- Fail the deploy job if the live health check fails.

Step 3: Final verification
- Run lint, typecheck, test, and e2e.
- Validate the workflow syntax locally as far as available.
- Confirm deploy never runs for `agent/**` or pull requests.

Done when:
- Deploy follows only green CI on `main`.
- Live `/api/health` smoke check runs after deploy.
- Failed CI prevents deployment.
- lint, typecheck, test, and e2e pass.
- Slice 4 is marked [x] in specs/D1-deploy.md "Build order".

Out of scope:
- Live two-browser Playwright.
- Product behavior changes.
