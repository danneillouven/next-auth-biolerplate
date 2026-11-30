# Features Rules

## Scope

Rules for `src/features` and every feature folder below it.

## File Order

1. Imports
2. Types / schemas
3. Constants
4. Helpers
5. Small sub-components
6. Main feature screen/component
7. `export default`

## Imports

Import order:

1. React/core
2. Router
3. External libs
4. UI components
5. Hooks/API/store
6. Types/schemas

## Target Structure

Each feature should follow this shape when folders are needed:

```text
src/features/feature-name
|
+-- assets       # static files only for this feature
+-- components   # feature-scoped presentational pieces, one component per file
+-- dialogs      # feature-scoped dialog components
+-- forms        # feature-scoped form components
+-- hooks        # feature-scoped hooks
+-- stores       # feature-scoped Zustand stores or other local state modules
+-- types        # feature-local TypeScript types
+-- utils        # feature-local utility functions
+-- feature-screen.tsx
```

## Rules

- Feature route screen stays at feature root, not inside `components`.
- Prefer `kebab-case` filenames.
- One component per file in `components`, `dialogs`, and `forms`.
- Create folder only when feature has real file for it. No empty scaffold folders.
- Keep direct imports only. No barrel files.
- No cross-feature imports unless app-level composition requires it. If code shared by multiple features, move it to shared layer like `src/components`, `src/hooks`, `src/lib`, `src/api`, or `src/types`.
- Keep shared UI in `src/components`. Move only feature-owned UI into feature folders.
- Keep centralized API clients under `@/api/...`; import inferred API contract types from `@/schema/...`.
- Keep app/router concerns out of feature folders. Route declarations, guards, and route search schema stay in app layer.
- Feature stores belong in `stores`. Global app/session state does not.
- Feature-local helpers belong in `utils`. If helper reused broadly, move it to `src/lib`.
- Feature-local types belong in `types`. API contract types stay in `src/schema` and must be inferred from Zod schemas.
- Dialog bodies and form bodies specific to one feature should live in that feature's `dialogs` or `forms`, not shared component folders.
- Feature screens use `export default`; app route pages import them directly.
- Keep components small. Keep screen body logic light. Extract local helper when worth it.
- Do NOT run lint or auto-fix lint issues.

## Migration Note

- Some older features may still use legacy folders like `screens`, `store`, or `lib`.
- When touching those features, prefer moving toward structure above instead of adding more legacy files.

## App Optimization

- Keep root feature screen focused on composition, queries, route state, and high-level handlers.
- Move dense JSX blocks into feature components/dialogs/forms.
- Move repeated state logic or route-sync logic into feature hooks when screen grows large.
- Keep derived data outside JSX when repeated or expensive.
- Reuse existing API/query/store paths. Do not duplicate fetch logic.
- Avoid heavy JSX compute; precompute or memoize when data is large.
- Keep query/store selectors narrow to cut rerenders.
