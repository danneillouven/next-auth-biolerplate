# Routes Rules

## Scope

Rules for `src/app`.

## Pattern

- Use Next.js App Router file conventions: `page.tsx`, `layout.tsx`, and `route.ts`.
- Use layouts to compose shared app structure and providers.
- Keep pages and layouts as Server Components by default.
- Import feature screens directly from `@/features/...`; keep page logic in the feature.
- Add `"use client"` only at boundaries that need client state, event handlers, hooks, or browser APIs.
- Use `loading.tsx`, `error.tsx`, and `not-found.tsx` for route states when needed.
- When protected routes are introduced, enforce authorization on the server before returning protected data.

```tsx
import SampleScreen from "@/features/sample/sample-screen";

export default function Home() {
  return <SampleScreen />;
}
```

## App Optimization

- Keep route files thin: route composition only, no feature logic.
- Use Next.js route-level code splitting to keep initial bundles small.
- Preserve auth guard consistency; avoid duplicate auth checks in pages when the server boundary already covers it.
- Do NOT run lint or auto-fix lint issues.
