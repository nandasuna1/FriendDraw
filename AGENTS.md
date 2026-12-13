# AGENTS.md

this is the main agents file, explicition how agents should behave

## Commands (run form repo root)
- install `npm install`

## Stack
Next.js 16 App Router, React 19, TypeScript 5 (strict), Tailwind 4, Drizzle ORM, Postgres.
Package manager is npm. Never use pnpm or yarn.

## Code style (only what the linter does not enforce)
- Named exports only. Default exports are allowed only in `page.tsx` and `layout.tsx`.
- Server Components by default. Add `'use client'` only for hooks or event handlers.
- Fetch in the page and pass data down as props. Never fetch inside a Client Component.

## Architecture
- `app/` routes · `components/` shared UI · `lib/` business logic · `db/` schema and migrations.
- `lib/` must never import from `app/`.
- Schema changes need a migration: `npm drizzle-kit generate`. Never edit a merged migration.

## Boundaries
- Never edit `app/generated/` or `db/migrations/*` by hand.
- Never commit `.env*` or any file containing a key.
- Ask before adding a dependency, changing CI, or touching `infra/`.

## Git
- Conventional commits: `feat:`, `fix:`, `chore:`, `docs:`. Branch: `type/short-description`.
- One PR per change. In the PR description say what changed and how you tested it.

## Nested files
A package with its own rules carries its own AGENTS.md next to its code. The nearest file wins.