---
agent: agent
description: Slice 1, create and join rooms
---
Build B1, B2, and B3: users can create a room, join with a unique name, and view the live waiting room.
Follow the stack and structure in copilot-instructions.md.
Read specs/S1-frienddraw-v1.md and specs/PLAN.md.

Work in the steps below. After each step: run the checks, fix failures,
give a one-line summary, and STOP.

Step 1: Room storage and validation
- Add SQLite with better-sqlite3 and zod as dependencies only if needed.
- Create the room and participant tables for code, creator, status, creation time, name, and recipient.
- Add server helpers and unit tests for room creation, joining, duplicate-name rejection, and waiting-room participant listing.
- Log "room created", "room joined", "room join rejected", and "room list read".

Step 2: Room API
- POST /api/rooms creates a room and returns its code and creator participant.
- POST /api/rooms/:code/join validates the code, room status, and unique name.
- GET /api/rooms/:code returns the waiting-room participant names.
- GET /api/rooms/:code/events streams participant updates with SSE.
- Log room API errors.

Step 3: Home and waiting room UI
- Replace the skeleton home page with create and join actions.
- Create a room: enter a name, submit, show the shareable code, and enter the waiting room.
- Join a room: enter code and name, submit, show duplicate-name errors, and enter the waiting room.
- Waiting room shows all participants as circles with initials.
- Use SSE to update the waiting room when participants join.

Step 4: Browser tests
- Add Playwright tests named "B1: Create a room", "B2: Join a room", and "B3: View the waiting room".
- Confirm creation, joining, duplicate-name validation, and participant circles.
- Add Vitest coverage for the room API behavior.

Done when:
- B1, B2, and B3 work locally in the browser.
- The three named Playwright tests pass.
- Room API unit tests pass.
- Log events are present in logs/app.log.
- lint, typecheck, test and e2e all pass.
- Slice 1 is marked [x] in specs/S1-frienddraw-v1.md "Build order".

Out of scope:
- Starting a draw or assigning recipients.
- Copying results or browser-local recovery.
- The 50-person limit and five-day expiration.

Rules for this slice:
- Only add dependencies that the steps need.
- Don't create README or extra docs.
