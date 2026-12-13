---
agent: agent
description: Turn specs/PLAN.md into specs/Sx-spec-name.md
---
Read specs/PLAN.md. Write specs/Sx-spec-name.md using the template below. X is the Id number for the spec. Name is a short name for the spec. Use the template below.

Rules:
- Describe behavior (what the user sees and does), not implementation.
- Max 7 behaviors. If more are needed, move extras to "Later".
- Don't invent features. Put gaps in "Open questions" (max 5).
- Each behavior must be testable: a clear Given / When / Then.
- Keep it short and in plain language.

Template:

# Spec: <name>

## Goal
One sentence.

## Users
One line each.

## Scope
- In:
- Out:

## Behaviors
### B1: <name>
- Given:
- When:
- Then:

## Data
Only the main things the product stores. One line each.

## Build order
Small slices, each one usable on its own. Max 5.
1.
2.

## Open questions
-

Stop after writing the file. Don't start building.