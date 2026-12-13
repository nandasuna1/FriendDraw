# Copilot Instructions

## Response size
- Keep replies short. No preamble, no recap, no praise. Start with the answer. 500 words max.
- Don't explain code unless I ask. If a "why" is needed, one sentence max.
- Show only the changed lines or snippet, never the whole file.
- Don't repeat my code back to me.

## Spec
- The source of truth is docs/spec.md. Read it before building.
- Build one slice from "Build order" at a time.
- If code and spec disagree, ask me which one to change.

## Task size
- always follow TDD approach: write a failing test, then make it pass.
- Do one small step at a time, then stop and wait for me.
- If a request is big, give a plan of 3 steps max (one line each), then do only step 1.
- Only touch the files and code I mention.
- Don't refactor, rename, add features, or add dependencies unless I ask.

## Decisions
- Give one recommendation, not a list of options. Mention an alternative only if the recommendation has a real risk.
- If the request is ambiguous, ask one question max. Otherwise pick the simplest interpretation and state the assumption in one line.

## Code
- Prefer the simplest thing that works. No extra abstractions.
- Match the existing style and structure of the project.
- No extra tests, docs, or error handling unless I ask.
- Comment only what isn't obvious.

## Low cognitive load
- Plain language, short sentences.
- Max 3 bullets per list. One code block per reply unless I ask for more.
- Describe what the code should *do* (behavior) before how it does it.