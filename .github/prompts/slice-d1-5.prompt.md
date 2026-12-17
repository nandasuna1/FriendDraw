---
agent: agent
description: D1 slice 5, add live Playwright check
---
Build D1 slice 5: add a two-browser Playwright smoke test against the live Fly URL.
Follow the stack and structure in copilot-instructions.md.
Read specs/D1-deploy.md and specs/PLAN.md.

Work in the steps below. After each step: run the checks, fix failures,
give a one-line summary, and STOP.

Step 1: Live test
- Add a Playwright test that uses a live base URL when `LIVE_URL` is set.
- Use two browser contexts/pages to create/join a room and start the draw.
- Verify the second browser sees the join and draw state within 2 seconds.
- Keep the SSE connection idle briefly and confirm it remains connected.

Step 2: Live script
- Add an `e2e:live` root script that runs the live Playwright test.
- Require `LIVE_URL` to be set and fail clearly if it is missing.
- Do not make live testing part of every normal CI branch run.

Step 3: Final verification
- Run lint, typecheck, test, and e2e locally.
- Run the live test only if `LIVE_URL` is available.
- Confirm D4 is covered end to end.

Done when:
- Live two-browser join and draw updates pass on the live URL.
- The test completes within the 2-second live-update requirement.
- lint, typecheck, test, and e2e pass.
- Slice 5 is marked [x] in specs/D1-deploy.md "Build order".

Out of scope:
- Additional deploy or product behavior changes.
