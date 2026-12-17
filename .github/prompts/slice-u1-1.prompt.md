---
agent: agent
description: U1 slice 1, design tokens and home screen
---
Build U1 slice 1: establish the shared visual tokens and redesign the home screen.
Follow the stack and structure in copilot-instructions.md.
Read specs/U1-ui.md and specs/PLAN.md.

Work in the steps below. After each step: run the checks, fix failures,
give a one-line summary, and STOP.

Step 1: Tokens and base styles
- Add one CSS file defining the design tokens for colors, spacing, and typography.
- Replace hard-coded color, spacing, and font-size values in the shared styles with tokens.
- Set a mobile-first page base with safe-area padding, `100dvh`, and no horizontal overflow.
- Add visible keyboard focus styles and reduced-motion-safe defaults.

Step 2: Home screen
- Redesign home with a white background, green primary action, and outlined secondary action.
- Add one short descriptive line under FriendDraw.
- Keep both existing action labels and roles.
- On a 375x667 viewport, put the large, thumb-friendly actions in the lower half.

Step 3: Verification
- Add Playwright coverage named `U2: Home screen` at 375x667.
- Check home has no horizontal scrolling at 320px and scales to 1280x800.
- Check controls are keyboard reachable and at least 44x44px.
- Capture and inspect screenshots at 375x667 and 1280x800.
- Run lint, typecheck, unit tests, and e2e.

Done when:
- U1 tokens are defined once and used by screen styles.
- U2 home behavior and home-specific U10/U12 checks pass.
- Existing Playwright tests still pass.
- lint, typecheck, test, and e2e pass.
- Slice 1 is marked [x] in specs/U1-ui.md after CI passes.

Out of scope:
- Forms, waiting-room visuals, result screen, API, or product behavior changes.
