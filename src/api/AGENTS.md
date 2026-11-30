# API Rules

## Scope

Rules for `src/api`.

## Client Pattern

- Use existing Axios instance/config in this folder.
- Do not create new Axios instance unless required.
- Search before adding API helper/function.
- One API function = one backend endpoint/action.
- No UI logic, component state, or React hooks in API request files.

## Request Bodies

- Zod schemas are source of truth.
- Parse request bodies, query objects, and route parameters before Axios.
- Infer request types from schemas in `src/schema`.
- Reuse existing schemas; no duplicates.
- Schemas live in `src/schema`, organized by domain.
- Do not define Zod schemas inside API files.

## Responses

- Request response data as `unknown` and parse it with an endpoint response schema before returning.
- Response schemas and inferred response types live in `src/schema`; do not define handwritten API contract interfaces in request files.
- Keep endpoint-specific schemas where backend response shapes differ.

## Organization

- Request functions live in relevant endpoint file under `src/api/endpoints`.
- Single-use API helper stays in that file.
- Shared helper moves to existing shared helper/lib path.

## App Optimization

- Avoid duplicate calls: reuse existing endpoint helpers.
- Return typed data directly; keep transformation minimal and predictable.
- Keep payload shaping close to schema rules.
- Do not add caching here if React Query/store layer already owns it.
- Keep error handling consistent with existing API pattern.
- Do NOT run lint or auto-fix lint issues.
