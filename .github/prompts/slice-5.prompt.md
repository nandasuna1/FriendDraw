---
agent: agent
description: Slice 5, enforce room limits and expiration
---
Build B7: rooms reject joins after the draw starts, at 50 participants, or five days after creation.
Follow the stack and structure in copilot-instructions.md.
Read specs/S1-frienddraw-v1.md and specs/PLAN.md.

Work in the steps below. After each step: run the checks, fix failures,
give a one-line summary, and commit the step.

Step 1: Room rules storage
- Reject joining a room that is at the 50-person limit.
- Reject or delete a room that is five days or older.
- Add unit tests for participant limits and room expiration.
- Log "room expired" when an expired room is rejected or deleted.

Step 2: Room rule API
- Return clear API errors for the 50-person limit and expired rooms.
- Keep existing clear errors for rooms that already started.
- Add API unit coverage for limits and expiration.

Step 3: Room limit UI
- Show the API rejection clearly when joining a full or expired room.
- Preserve existing waiting-room behavior and clear join errors.

Step 4: Browser test
- Add a Playwright test named "B7: Enforce room rules".
- Confirm joining a started room remains rejected.
- Add Vitest coverage for the 50-person limit and five-day expiration.

Done when:
- B7 works locally in the browser.
- The named Playwright test passes.
- Room limit and expiration unit/API tests pass.
- lint, typecheck, test and e2e all pass.
- Slice 5 is marked [x] in specs/S1-frienddraw-v1.md "Build order".

Out of scope:
- Accounts, wish lists, and viewing results on another device.
- Removing participants or multiple draws per profile.

Rules for this slice:
- Only add dependencies that the steps need.
- Don't create README or extra docs.
