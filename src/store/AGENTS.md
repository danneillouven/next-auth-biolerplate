# Store Rules

## Scope

Rules for `src/store`.

## Rules

- Zustand stores live here.
- Store files use `*.store.ts`.
- Keep store state/actions typed.
- Keep API request functions outside stores unless existing pattern does otherwise.
- Avoid UI rendering logic in stores.
- Reuse existing stores before adding new global state.
- Keep local component state local when it is not shared.

## App Optimization

- Keep selectors narrow to reduce rerenders.
- Split unrelated global state instead of growing one broad store.
- Avoid storing data already owned by React Query/cache unless app needs global UI access.
- Keep persisted state minimal and non-sensitive.
- Do NOT run lint or auto-fix lint issues.
