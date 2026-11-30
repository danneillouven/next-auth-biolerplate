# UI Primitive Rules

## Scope

Rules for `src/components/ui`.

## Rules

- Treat files here as shared shadcn-style primitives.
- Preserve primitive API compatibility with existing usage.
- Prefer Radix primitives where component behavior needs accessibility.
- Do not add page/domain logic.
- Do not create one-off variants for a single page; compose in page/component layer instead.

## App Optimization

- Keep primitives lightweight and tree-shakeable.
- Preserve focus, keyboard, disabled, and loading states.
- Do NOT run lint or auto-fix lint issues.
