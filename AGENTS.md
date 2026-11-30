# Repo Rules

## Scope

Root rules apply everywhere unless deeper `AGENTS.md` overrides.

## App Shape

- Next.js App Router + React + TypeScript, strict mode.
- App shell, layouts, and file-based route declarations: `src/app/`.
- Route pages stay thin and import feature screens from `src/features/`.
- Keep components server-rendered by default; add `"use client"` only for client state, event handlers, hooks, or browser APIs.
- Client-only providers belong in a client component composed by the app layout.
- Feature modules: `src/features/`.
- Feature route screens live at feature root, with feature-scoped `components/`, `dialogs/`, `forms/`, `hooks/`, `stores/`, `types/`, `utils/`, and optional `assets/`.
- Shared components: `src/components/`; shadcn primitives: `src/components/ui/`.
- API clients: `src/api/endpoints/`.
- HTTP and realtime contracts, including all exported API types: `src/schema/`.
- App-wide Zustand stores: `src/store/`; feature-local Zustand stores live under their feature.
- Global CSS and Tailwind v4 entrypoint: `src/app/globals.css`.
- Static assets: `public/`.
- Generated build output: `.next/`; do not edit.

## Commands

- `npm install`: install deps.
- `npm run dev`: Next.js dev server.
- `npm run build`: Next.js production build, including TypeScript checks.
- `npm run start`: serve production build.
- `npx tsc --noEmit`: check TypeScript.

## Global Code Rules

- Prefer `@/...` imports.
- Keep explicit types at boundaries: API, stores, props.
- Treat Zod schemas as the single source of truth for API contracts. Infer contract types with `z.infer`, `z.input`, or `z.output`; do not add handwritten API response interfaces.
- Name schema values and functions in camelCase (for example, `upsertBusinessSchema`); reserve PascalCase for types, classes, and React components. Keep serialized API field casing identical to the backend contract.
- Follow existing file style; no drive-by format.
- Before adding helper/function, search for existing implementation.
- Single-use helper stays local. Shared helper goes to `src/lib/`.
- If code in `src/components`, `src/lib`, or other shared/global folders is used by only one feature, move it into that feature.
- If functions, components, or similar parts are duplicated across multiple completed features, extract them into the appropriate shared/global folder.

## App Optimization

- Keep rerenders small: memoize only when props/data churn proves it useful.
- Keep derived data outside JSX when repeated or expensive.
- Avoid duplicate network calls; reuse existing query/API/store paths.
- Use Next.js route-level code splitting; dynamically import heavy client components when needed.
- Do not add new dependencies for small helpers or UI already covered by existing stack.

## Tests

- No test runner configured.
- If adding tests, keep near code: `src/**/__tests__/*.test.tsx`.
- Include clear manual reproduction/how-to-test notes.

## Commits / PRs

- Conventional commits: `feat(scope): ...`, `fix(scope): ...`, `refactor(scope): ...`, `chore(dependencies): ...`.
- PR needs summary, how-to-test, screenshots for UI, config/env notes.

## Security

- Runtime config uses `.env*` files in the project root and `process.env`.
- Only public browser configuration uses `NEXT_PUBLIC_*`; those values are inlined at build time.
- Keep API keys, tokens, and other secrets in server-only environment variables and code.
- Do not commit real secrets.
