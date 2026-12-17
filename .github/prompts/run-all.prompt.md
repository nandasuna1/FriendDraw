---
agent: agent
description: Build all remaining slices autonomously, with checkpoints and handoff
---
Build the remaining work without stopping between steps.
This prompt overrides the "one step, then stop" rule in
copilot-instructions.md. All other rules still apply.

Start:
1. Read specs/HANDOFF.md if it exists. It says where the last agent stopped.
2. Read the active spec (see copilot-instructions.md) and specs/PLAN.md.
3. Find the first slice not marked [x] in "Build order".
4. For S1, use the existing .github/prompts/slice-<N>.prompt.md files.
   For other specs, use .github/prompts/slice-<SPEC-ID-lower>-<N>.prompt.md
   (for example, slice-d1-1.prompt.md). If missing, create the prompt from
   the active spec and specs/PLAN.md. Don't ask me to review it.
5. Work on the branch agent/build. Create it if missing. Never commit to main.

Loop, for each step of the slice file:
1. Do the step.
2. Run lint, typecheck, test (and e2e when it exists). Fix failures.
3. Commit with a message like "slice N step M: <summary>".
4. Update specs/HANDOFF.md (format below).
5. Go to the next step without waiting for me.

When all steps of a slice are done:
1. Check every item in the slice's "Done when" locally (Playwright MCP for UI).
2. Push the branch: `git push -u origin agent/build`.
3. Wait for CI:
   - Get the run: `gh run list --branch agent/build --limit 1 --json databaseId,status`
     (if the run is not there yet, wait 10 seconds and retry, up to 3 times)
   - Watch it: `gh run watch <databaseId> --exit-status`
4. If CI passed:
   - Mark the slice [x] in the spec's Build order, commit and push.
   - Update HANDOFF.md, then plan and start the next slice.
5. If CI failed, fix attempt (max 2 per slice):
   - Read the failure: `gh run view <databaseId> --log-failed`
   - If the e2e job failed, also read logs/app.log and the test output.
   - Fix the root cause, run all checks locally, commit
     "fix CI (attempt N/2): <summary>", push, and go back to step 3.
   - Write the attempt count in HANDOFF.md under "Known problems".
6. If CI still fails after 2 fix attempts: stop with reason C.

STOP only in these cases:
A. You have a question that blocks you. Ask exactly one, with your suggested
   answer. Write it in HANDOFF.md under "Blocked on" first.
B. Checkpoint limit: you completed 8 steps in this chat, OR you notice you no
   longer remember details of earlier files or decisions, OR the chat was
   summarized. Treat any of these as "context is about 40% full".
C. CI failed on a slice after 2 fix attempts, or the same local check
   failed 3 times in a row. Put the last error summary and what you tried
   in HANDOFF.md.
D. Every slice in the spec is [x] and CI checks pass locally.

When you stop, always:
1. Make sure everything is committed.
2. Rewrite specs/HANDOFF.md.
3. Reply with only: the stop reason (A, B, C or D), what is done, and
   "Open a new chat and run /run-all to continue" (for B and C).

specs/HANDOFF.md format (overwrite each time, keep under 40 lines):

# Handoff
Updated: <date/time>
Branch: agent/build
Current slice: <N>, step <M> of <total>
Last commit: <hash and message>

## Done
- <slices and steps finished, one line each>

## Next
- <exact next action>

## Decisions made
- <choices a new agent must not undo>

## Known problems
- <failing checks, flaky tests, workarounds>

## Blocked on
- <question for me, or "nothing">

Rules:
- Don't ask for confirmation between steps.
- Don't add anything outside the spec. Gaps go in "Blocked on".
- Don't edit the spec's behaviors, only the [x] marks.
- Push only to agent/build. Never push to main, never merge, never open PRs.
- Never use --force.
- Don't edit ci.yml, the workflow permissions or branch rules to make CI pass.
  Fix the code or the tests instead. If the pipeline itself looks broken, stop
  with reason A. Exception: the deploy job that the active spec's slice explicitly asks for.
- Don't change the stack or add dependencies the steps don't need.
- Keep replies to one line per step while working.