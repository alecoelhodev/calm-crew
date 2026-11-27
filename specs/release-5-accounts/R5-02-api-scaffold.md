# R5-02: GraphQL API scaffold
**Release:** 5 · **Depends on:** R5-01 · **MVP plan ref:** Technical architecture

## Goal
A running NestJS GraphQL API with MongoDB locally, secure defaults, and a health check.

## Scope
- `apps/api`: NestJS app with `GraphQLModule` (Apollo driver, code-first, schema written to `apps/api/schema.gql`), `MongooseModule`, `ConfigModule` with startup validation of every env var (fail fast if missing).
- `docker-compose.yml` at the root: MongoDB (with auth on, a non-root user) and the API. `.env.example` with names only and placeholder values, no real secrets.
- Secure defaults:
  - Introspection and the landing page/playground off when `NODE_ENV=production`.
  - Depth limit and complexity limit plugins.
  - `formatError` returns `{ message, extensions: { code } }` only; unknown errors become "Internal error" with a request id. Full error logged on the server.
  - Request body size limit; CORS allows only the web app origin; `helmet` headers.
  - CSRF protection on cookie-authenticated requests (for example require a custom header such as `x-apollo-operation-name` or `apollo-require-preflight`; Apollo Server's CSRF prevention should stay on).
  - Rate limiting (per IP and per session).
  - Structured JSON logs with a redaction list (emails, incident fields, cookies, auth headers).
- `GET /health` (no DB details in the response).
- `packages/domain` shared: entity types reused for GraphQL object types where it fits.

## Acceptance checks
- [ ] `docker compose up` starts Mongo and the API; `/health` returns 200.
- [ ] With `NODE_ENV=production`, an introspection query fails.
- [ ] A query deeper than the limit is rejected.
- [ ] Forcing a Mongo error returns "Internal error" to the client and the full error only in server logs.
- [ ] Missing env var → API refuses to start with a clear server-side message.

## Tests
- e2e: health, introspection off in production, depth limit, masked errors.
