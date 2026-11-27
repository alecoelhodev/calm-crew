# R1-02: Workspace scaffold
**Release:** 1 · **Depends on:** R1-01 · **MVP plan ref:** Technical architecture

## Goal
A repo where `npm install && npm start` serves an empty Angular app, and lint and tests run from the root.

## Scope
- Root `package.json` with npm workspaces `apps/*`, `packages/*`; scripts `start`, `build`, `test`, `lint`, `format`.
- `apps/web`: Angular app generated with the CLI: standalone components, strict mode, SCSS, routing, zoneless or zone-based per the current CLI default.
- `packages/domain`: TypeScript library with `src/entities/` (empty interfaces file), `src/ids.ts` (`newId()` wrapping `crypto.randomUUID()`), its own test setup.
- ESLint + Prettier, `.editorconfig`, `.nvmrc`, `.gitignore`.
- `git init` and a first commit.
- A Content Security Policy `<meta>` in `index.html`: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self' blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'`. `style-src` allows inline styles because Angular injects component styles as `<style>` tags and a static offline PWA can't issue per-request nonces; scripts stay `'self'` only. Production builds turn off critical-CSS inlining (it adds an inline `onload` handler that `script-src 'self'` would block).

## Out of scope
- PWA, i18n, Dexie (later tasks).

## Acceptance checks
- [ ] `npm install && npm start` serves the app at `http://localhost:4200`.
- [ ] `npm test` runs web and domain tests (one sample test each) and passes.
- [ ] `npm run lint` passes with no warnings.
- [ ] `apps/web` imports `newId` from `@calmcrew/domain` through the workspace.

## Tests
- `newId()` returns a valid UUID v4 and two calls never match.
