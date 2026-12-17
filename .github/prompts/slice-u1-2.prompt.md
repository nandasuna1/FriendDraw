---
agent: agent
description: U1 slice 2, redesign forms and shared controls
---
Build U1 slice 2: make create/join forms and shared controls mobile-friendly and accessible.
Follow the stack and structure in copilot-instructions.md.
Read specs/U1-ui.md and specs/PLAN.md.

Work in the steps below. After each step: run the checks, fix failures,
give a one-line summary, and STOP.

Step 1: Form layout and controls
- Apply shared token-based styles to create and join forms.
- Keep all current labels, roles, and behavior.
- Make fields full width, at least 44px tall, and at least 16px text.
- Keep visible labels and a clear keyboard focus style.
- Make buttons at least 44x44px with the existing green/outlined hierarchy.

Step 2: Accessible validation
- Render validation errors as plain text adjacent to the relevant field.
- Associate errors with their fields for assistive technology.
- Keep taken-name, wrong-code, and full-room behavior and messages intact.
- Ensure errors are understandable without relying on color.

Step 3: Verification
- Add Playwright tests named `U3: Forms` at 375x667.
- Check focus, field dimensions/font size, error adjacency, and 320px overflow.
- Capture and inspect create/join screenshots at 375x667 and 1280x800.
- Run lint, typecheck, unit tests, and e2e.

Done when:
- Create/join forms meet U3 and form-specific U10/U12 checks.
- Existing S1 and D1 behaviors and tests remain intact.
- lint, typecheck, test, and e2e pass.
- Slice 2 is marked [x] in specs/U1-ui.md after CI passes.

Out of scope:
- Waiting-room balls, result styling, API changes, or product behavior changes.
