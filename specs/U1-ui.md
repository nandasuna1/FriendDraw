# Spec: FriendDraw UI (U1)

## Goal
Give FriendDraw a minimalist, white look with one accent color, built mobile first, where people waiting in a room appear as small balls drifting around the screen.

## Users
- Friends on a phone (the main case): one hand, small screen, often on mobile data.
- Friends on a laptop: same app, more space.

## Scope
- In:
  - Visual redesign of every existing screen: home, create, join, waiting room, result.
  - Design tokens (colors, spacing, type) in one CSS file.
  - Floating balls in the waiting room.
  - Mobile first layout, touch-friendly controls, reduced-motion support.
- Out:
  - Any change to product behavior, rules or API from S1 and D1.
  - Dark mode, logo, illustrations, sounds, confetti, translations.
  - UI libraries, animation libraries, icon packs, web fonts from the internet.

## Assumptions
- Style: minimalist. White background, one accent, lots of space, no shadows or borders unless needed.
- Accent: green `#15803d` (white text on it passes contrast). Highlight: yellow `#facc15`, used only as a fill with dark text, never as text on white.
- Neutrals: text `#111827`, muted text `#6b7280`, surface `#f9fafb`, line `#e5e7eb`.
- Font: system font stack. Two sizes of headings, one body size.
- Layout: single column, max width 480 px, centered on large screens.
- Animation uses CSS only (keyframes and transforms). No new dependencies.
- Existing Playwright tests must keep passing. Keep current texts and roles, or update the tests in the same step.

## Behaviors

### U1: Design tokens and base styles
- Given: any screen.
- When: it renders.
- Then: all colors, spacing and font sizes come from CSS variables defined once in a single tokens file, and no screen hardcodes a color.

### U2: Home screen
- Given: I open the app on a phone.
- When: the home page loads.
- Then: I see the name "FriendDraw", one short line of text, and two large buttons: "Create a draw" (filled green) and "Enter a room code" (outlined). Both are reachable with the thumb, in the lower half of the screen.

### U3: Forms
- Given: I am creating or joining a draw.
- When: I fill in the form.
- Then: inputs are full width, at least 44 px tall, with a visible label, a clear focus state, and a font size of at least 16 px (so mobile browsers don't zoom).
- And: errors (taken name, wrong code, full room) show as plain text under the field, in a readable color, and never only as color.

### U4: Waiting room balls
- Given: I am in a waiting room.
- When: the room has people.
- Then: each person is a ball with their initials, drifting slowly and independently inside the screen area, never leaving it.
- And: my own ball is yellow, and the others are green.
- And: the room code and the number of people stay visible at the top, outside the moving area.

### U5: Joining and leaving motion
- Given: I am watching the waiting room.
- When: someone joins.
- Then: their ball grows in from nothing in under 0.5 seconds, and the other balls do not jump or restart their motion.

### U6: Ball size and many people
- Given: a room has between 1 and 50 people.
- When: the count changes.
- Then: balls shrink in steps as the room fills (large up to 10 people, medium up to 25, small up to 50), and all initials stay readable.

### U7: Full names for balls
- Given: balls show only initials.
- When: I tap or hover a ball.
- Then: its full name appears next to it for a moment.
- And: a visually hidden list of all names exists for screen readers.

### U8: Creator's start button
- Given: I am the creator in the waiting room.
- When: the room has fewer than 3 people.
- Then: the "Start draw" button is shown disabled with a short line explaining why.
- When: the room has 3 or more.
- Then: the button becomes active, fixed at the bottom of the screen on mobile.

### U9: Result screen
- Given: the draw has started.
- When: I see my result.
- Then: the name of the person I got is large and centered, with a short fade-in.
- And: the "Copy" button and the "save this result" warning are visible without scrolling on a 375 x 667 screen.

### U10: Mobile first
- Given: any screen, at widths from 320 px up to 1280 px.
- When: I use it.
- Then: there is no horizontal scrolling, touch targets are at least 44 x 44 px, the layout uses `100dvh` instead of `100vh`, and content stays clear of the phone's notch and home bar.

### U11: Reduced motion
- Given: my device has "reduce motion" turned on.
- When: I am in the waiting room.
- Then: balls do not drift. They sit in a still arrangement, and joins appear without animation.

### U12: Accessibility basics
- Given: any screen.
- When: I use a keyboard or a screen reader.
- Then: all controls are reachable by keyboard, text contrast is at least 4.5:1, and new people joining are announced politely (for example "Ana joined").

## Data
- No new data and no API changes.
- Ball motion values (direction, speed, delay) come from the person's name, so each ball moves the same way after a re-render and nothing jumps when others join.

## Build order
Each slice ends with green CI and keeps all existing tests passing. Slice numbers continue from the last spec.
1. [x] Tokens and home: the tokens file, base styles, and the home screen. Covers U1, U2, U10, U12 (home only).
2. [x] Forms and shared pieces: create and join screens, buttons, inputs, error text. Covers U3, U10, U12.
3. [x] Waiting room: balls, drifting, join animation, sizes, names on tap, creator's start button. Covers U4, U5, U6, U7, U8, U11.
4. [x] Result and audit: result screen, then a check of every screen at 320, 375 and 1280 px width. Covers U9, U10, U11, U12.

## Verification
- Playwright tests named by behavior (U2, U3, U4, ...), each running at a 375 x 667 viewport, plus one at 1280 x 800.
- A test per screen that checks `document.documentElement.scrollWidth <= window.innerWidth` at 320 px (U10).
- A test with `reducedMotion: 'reduce'` that checks balls have no running animation (U11).
- The agent takes a screenshot of each screen with Playwright MCP at 375 px and 1280 px and checks it before marking a slice done.

## Open questions
- Is green as the main color and yellow as the highlight OK, or do you prefer yellow as the main color? R: keep green
- Should balls bounce off each other, or just drift past? R: just drift, since collisions need JavaScript physics and cost more battery on phones
- Should the app name "FriendDraw" stay as plain text, or do you want a simple mark next to it? R: plain text