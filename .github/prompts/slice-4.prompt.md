---
agent: agent
description: Slice 4, restore rooms and results after refresh
---
Build B6: a person's browser remembers their room and participant so refresh or reopening restores the waiting room or result.
Follow the stack and structure in copilot-instructions.md.
Read specs/S1-frienddraw-v1.md and specs/PLAN.md.

Work in the steps below. After each step: run the checks, fix failures,
give a one-line summary, and commit the step.

Step 1: Browser memory
- Save the room code and participant name in local storage after create or join.
- Save the assigned result after the started result is loaded.
- Restore remembered room and participant on app startup.
- Log no new server events.

Step 2: Recovery UI
- If the remembered room is waiting, show the same waiting room.
- If the remembered room has started, show the participant's result.
- If remembered data is missing or invalid, clear it and show the home page.

Step 3: Browser test
- Add a Playwright test named "B6: Return to a room after refreshing".
- Confirm a participant can refresh while waiting and remain in the waiting room.
- Confirm the participant can refresh after the draw and still see the same result.
- Keep Vitest coverage passing.

Done when:
- B6 works locally in the browser.
- The named Playwright test passes.
- lint, typecheck, test and e2e all pass.
- Slice 4 is marked [x] in specs/S1-frienddraw-v1.md "Build order".

Out of scope:
- The 50-person room limit.
- Five-day room expiration.
- Viewing a room or result on another browser or device.

Rules for this slice:
- Only add dependencies that the steps need.
- Don't create README or extra docs.
