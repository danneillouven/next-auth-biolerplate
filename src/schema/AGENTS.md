# Schema Rules

## Scope

Rules for `src/schema`.

## Rules

- Zod schemas live here, grouped by domain.
- Schemas are the single source of truth for HTTP and realtime request, route-param, query, response, pagination, event, and acknowledgement contracts.
- Export contract types exclusively with `z.infer`, `z.input`, or `z.output` when reused.
- Name schema constants in camelCase and inferred types in PascalCase. Never normalize or rename serialized fields away from the backend's exact casing.
- Make response objects passthrough at relevant nesting levels so known fields are validated while future backend additions are preserved.
- Model serialized transport values, including ISO date strings, nullable relations, money units, and decimal number/string unions.
- Reuse existing schemas before adding new ones.
- Keep validation messages consistent with nearby schemas.
- Do not import UI, React hooks, stores, or API clients.

## App Optimization

- Keep schemas composable; share common fragments only when reused.
- Avoid duplicate schema definitions across domains.
- Keep transforms/refinements predictable and cheap.
- Do NOT run lint or auto-fix lint issues.
