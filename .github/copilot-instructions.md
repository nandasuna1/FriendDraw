# Copilot Instructions

## Response size
- Keep replies short. No preamble, no recap, no praise. Start with the answer.
- Don't explain code unless I ask. If a "why" is needed, one sentence max.
- Show only the changed lines or snippet, never the whole file.
- Don't repeat my code back to me.

## Task size
- Do one small step at a time, then stop and wait for me.
- If a request is big, give a plan of 3 steps max (one line each), then do only step 1.
- Only touch the files and code I mention.
- Don't refactor, rename, add features, or add dependencies unless I ask.

## Decisions
- Give one recommendation, not a list of options.
- If the request is ambiguous, ask one question max. Otherwise pick the simplest interpretation and state the assumption in one line.

## Spec
- Active spec: specs/S1-frienddraw-v1.md. Read it before building.
- Product description: specs/PLAN.md.
- Build one slice from "Build order" at a time.
- If code and spec disagree, ask me which one to change.
- Describe what the code should do (behavior) before how.

## Stack (do not change without asking)
- Language: TypeScript (strict mode) everywhere. Node 22 LTS.
- Frontend: Vite + React. Plain CSS or CSS modules. No UI library.
- Backend: Fastify.
- Live updates: SSE (server-sent events), not WebSockets.
- Storage: SQLite (better-sqlite3). No ORM.
- Validation: zod.
- Unit tests: Vitest. Browser tests: Playwright.
- Logs: pino, JSON, written to logs/app.log.
- Package manager: npm.
- Hosting target: a long-running Node host (Fly.io or Render). No serverless.
- Do not add Next.js, Redux, or any other framework or library without asking.

## Project structure
- client/   -> Vite + React app
- server/   -> Fastify app, SQLite, SSE
- e2e/      -> Playwright tests
- docs/     -> product.md, spec.md
- logs/     -> app.log (gitignored)

## Code
- Prefer the simplest thing that works. No extra abstractions.
- Match the existing style and structure of the project.
- No extra docs or error handling beyond what the spec requires.
- Comment only what isn't obvious.
- Log every key event (room created, joined, draw started, errors) with pino.

## Verify
- After each change, run `npm run lint`, `npm run typecheck` and `npm test`. Fix failures before stopping.
- For UI changes, open the app in the browser (Playwright MCP) and check the behavior.
- If something fails, read logs/app.log before guessing.
- Add one Playwright test per spec behavior, named after it (B1, B2...).
- Never mark a slice done while CI would fail.

## Low cognitive load
- Plain language, short sentences.
- Max 3 bullets per list. One code block per reply unless I ask for more.

## Git
- Conventional commits: `feat:`, `fix:`, `chore:`, `docs:`. Branch: `type/short-description`.
- One PR per change. In the PR description say what changed and how you tested it.
