# Handoff
Updated: 2026-12-16T21:55:00-03:00
Branch: agent/build
Current slice: none
Last commit: 5b34057 slice D1 5 step 1: add live two-browser Playwright check

## Done
- Switched the active spec to D1.
- Verified all S1 Build order slices are marked complete.
- Added D1-specific slice prompt naming.
- Added one-server production build/start support.
- Added static React serving, SPA fallback, and JSON API 404 handling.
- Added D1 production and browser coverage.
- Slice D1 1 passed CI: 49180098677.
- Marked Slice 1 [x] in D1 Deploy.
- Added a multi-stage Dockerfile with native SQLite build dependencies.
- Verified a Docker restart preserved a two-person room on `/data`.
- Passed lint, typecheck, unit tests, and e2e.
- Slice D1 2 passed CI: 49943486729.
- Marked Slice 2 [x] in D1 Deploy.
- Added and validated Fly config for `friend-draw`, `/data`, and `/api/health`.
- Kept deployment as a CI/manual boundary with no live deploy run.
- Slice D1 3 passed CI: 49944651706.
- Marked Slice 3 [x] in D1 Deploy.
- Added a `ci-pass` gate and main-only Fly deploy job.
- Added a live `/api/health` smoke check after deploy.
- Passed lint, typecheck, unit tests, and e2e.
- Slice D1 4 passed CI: 49945075529.
- Marked Slice 4 [x] in D1 Deploy.
- Added a live Playwright test for two-browser join and draw updates.
- Added `LIVE_URL`-guarded `e2e:live` scripts.
- Passed normal and local live Playwright verification.
- Slice D1 5 passed CI: 49945438593.
- Marked every D1 Build order slice complete.

## Next
- None.

## Decisions made
- Deploy branch is `agent/build`.
- D1 prompts use `slice-d1-N.prompt.md`.

## Known problems
- None.

## Blocked on
- nothing
