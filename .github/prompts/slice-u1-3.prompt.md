---
agent: agent
description: U1 slice 3, redesign the waiting room
---
Build U1 slice 3: display participants as accessible, independently drifting balls.
Follow the stack and structure in copilot-instructions.md.
Read specs/U1-ui.md and specs/PLAN.md.

Work in the steps below. After each step: run the checks, fix failures,
give a one-line summary, and STOP.

Step 1: Ball layout and deterministic motion
- Show participant initials as balls inside a contained waiting-room area.
- Use name-derived CSS variables for each ball's direction, speed, and delay.
- Keep each ball within the area and prevent existing balls from restarting when participants join.
- Use CSS-only motion and stop it under `prefers-reduced-motion`.
- Make the current participant yellow and others green.
- Keep room code/count visible outside the moving area.

Step 2: Accessible names and responsive sizes
- Reveal full names on tap/hover briefly without hiding initials.
- Add a visually hidden participant-name list for screen readers.
- Grow new balls in under 0.5 seconds without restarting existing motion.
- Size balls by participant counts: large through 10, medium through 25, small through 50.
- Add a polite announcement when a participant joins.

Step 3: Creator start control
- Keep the creator-only start button disabled under three participants and explain why.
- Make it active at three or more and fixed at the bottom on mobile.
- Preserve waiting-room and draw behavior.

Step 4: Verification
- Add tests U4, U5, U6, U7, U8, and U11 at 375x667.
- Verify reduced motion stops animation, join does not restart other motion, and no overflow at 320px.
- Capture and inspect waiting-room screenshots at 375x667 and 1280x800.
- Run lint, typecheck, unit tests, and e2e.

Done when:
- Waiting-room behavior U4-U8 and U11 passes, with existing S1/D1 tests intact.
- lint, typecheck, test, and e2e pass.
- Slice 3 is marked [x] in specs/U1-ui.md after CI passes.

Out of scope:
- Result screen redesign or product behavior changes.
