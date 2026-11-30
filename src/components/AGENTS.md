# Components Rules

## Scope

Rules for `src/components`, except deeper `src/components/ui`.

## Naming

- Reusable files use `kebab-case.tsx` unless existing pattern uses `PascalCase.tsx`.
- Form components live in `src/components/forms`.
- Dialog-focused components live in `src/components/dialog`.
- Shared primitives from shadcn live in `src/components/ui`.

## Rules

- Prefer shadcn/ui components first.
- If shadcn primitive missing, use Radix UI primitives.
- If neither fits, create custom component matching existing patterns.
- Keep props typed explicitly at component boundary.
- Keep component state local only when not shared elsewhere.
- Use existing shared components before adding another variant.

## App Optimization

- Keep component props stable and focused.
- Avoid expensive derived values inside render; compute once or memoize when useful.
- Avoid unnecessary wrapper elements that complicate layout.
- Do NOT run lint or auto-fix lint issues.
