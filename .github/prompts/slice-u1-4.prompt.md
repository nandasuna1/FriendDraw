---
agent: agent
description: U1 slice 4, redesign the result screen and audit layouts
---
Build U1 slice 4: finish the result screen and audit all UI screens.
Follow the stack and structure in copilot-instructions.md.
Read specs/U1-ui.md and specs/PLAN.md.

Work in the steps below. After each step: run the checks, fix failures,
give a one-line summary, and STOP.

Step 1: Result screen
- Show the result as a focused result screen after the draw starts.
- Fade the recipient name in briefly.
- Keep Copy and the save-this-result warning visible without scrolling at 375x667.
- Preserve existing copy and refresh behavior.

Step 2: Screen audit
- Audit home, create, join, waiting, and result layouts at 320, 375, and 1280 px.
- Remove horizontal overflow and preserve the notch and home-bar safe areas.
- Keep touch targets at least 44 px and use reduced motion when requested.

Step 3: Verification
- Add tests U9, U10, U11, and U12 for the remaining behaviors.
- Capture and inspect each screen at 375x667 and 1280x800.
- Run lint, typecheck, unit tests, and e2e.

Step 4: CI and completion
- Push agent/build and wait for CI.
- Mark slice 4 [x] in specs/U1-ui.md only after CI passes.

Done when:
- Result behavior U9 passes, and U10-U12 are covered across the screens.
- lint, typecheck, test, and e2e pass.
- Slice 4 is marked [x] in specs/U1-ui.md after CI passes.
