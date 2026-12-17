---
agent: agent
description: Slice 2, start and assign a draw
---
Build B4: the creator can start a draw with at least three participants, assigning exactly one recipient to every participant without self assignments.
Follow the stack and structure in copilot-instructions.md.
Read specs/S1-frienddraw-v1.md and specs/PLAN.md.

Work in the steps below. After each step: run the checks, fix failures,
give a one-line summary, and STOP.

Step 1: Draw assignment storage
- Add draw assignment data to the existing room participant records.
- Add a unit-tested random assignment function that returns one recipient per participant and never assigns someone to themselves.
- Reject starts that have fewer than three participants.
- Log "draw started".

Step 2: Draw API
- POST /api/rooms/:code/draw starts the draw for the creator.
- Reject draw starts from a non-creator and rooms with fewer than three participants.
- Set the room status to started and prevent later joins.
- Return clear API errors.

Step 3: Creator waiting-room UI
- Show a Start draw button only for the creator.
- Disable or hide the button when fewer than three participants.
- Update the UI to indicate the draw has started.

Step 4: Browser tests
- Add a Playwright test named "B4: Start the draw".
- Confirm only the creator can start, fewer than three is blocked, assignments are valid, and joining is then rejected.
- Keep unit coverage for assignment and API behavior.

Done when:
- B4 works locally in the browser.
- The named Playwright test passes.
- Assignment and API unit tests pass.
- Log event "draw started" is present in logs/app.log.
- lint, typecheck, test and e2e all pass.
- Slice 2 is marked [x] in specs/S1-frienddraw-v1.md "Build order".

Out of scope:
- Showing or copying the recipient result.
- Browser-local recovery.
- Participant limits and five-day expiration.

Rules for this slice:
- Only add dependencies that the steps need.
- Don't create README or extra docs.
