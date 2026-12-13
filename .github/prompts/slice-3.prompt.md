---
agent: agent
description: Slice 3, show copy and save draw results
---
Build B5: participants can view their assigned recipient, copy the name, and see a clear warning to save the result.
Follow the stack and structure in copilot-instructions.md.
Read specs/S1-frienddraw-v1.md and specs/PLAN.md.

Work in the steps below. After each step: run the checks, fix failures,
give a one-line summary, and commit the step.

Step 1: Recipient result API
- Add GET /api/rooms/:code/results/:name that returns that participant's assigned recipient.
- Reject missing rooms or unknown participants with clear API errors.
- Keep recipient assignment private and unit test the result API behavior.
- Log "participant result read" and "participant result read rejected".

Step 2: Result UI
- When the room is started, show each participant's assigned recipient name.
- Add a Copy button that copies the recipient name to the clipboard.
- Show a clear warning to save or remember the result.
- Keep the waiting-room participant list and creator draw controls working.

Step 3: Browser test
- Add a Playwright test named "B5: View and copy a result".
- Confirm one participant sees their assigned name, no participant is shown their own name, Copy works, and the save warning is visible.
- Keep unit coverage for recipient result behavior.

Done when:
- B5 works locally in the browser.
- The named Playwright test passes.
- Recipient and API unit tests pass.
- Log events are present in logs/app.log.
- lint, typecheck, test and e2e all pass.
- Slice 3 is marked [x] in specs/S1-frienddraw-v1.md "Build order".

Out of scope:
- Browser-local room recovery after refresh.
- Participant limits and five-day room expiration.

Rules for this slice:
- Only add dependencies that the steps need.
- Don't create README or extra docs.
