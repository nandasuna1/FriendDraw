# Handoff
Updated: 2026-12-16T21:47:00-03:00
Branch: agent/build
Current slice: D1 3, step 2 of 2
Last commit: pending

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

## Next
- Push the Fly config, wait for CI, and mark Slice 3 complete if green.

## Decisions made
- Deploy branch is `agent/build`.
- D1 prompts use `slice-d1-N.prompt.md`.

## Known problems
- None.

## Blocked on
- nothing
