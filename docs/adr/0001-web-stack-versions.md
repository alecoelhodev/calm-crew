# ADR 0001: Web stack versions

- **Status:** Accepted
- **Date checked:** 2026-11-27
- **Task:** [R1-01](../../specs/release-1-sos-kit/R1-01-version-check.md)

## Decision

Pin these exact versions for the Angular PWA (`apps/web`) and `packages/domain`. Use `--save-exact` (or `save-exact=true` in `.npmrc`) so no version gets `^` or `~`.

### Runtime

| Package | Version | Latest release | Why |
| --- | --- | --- | --- |
| Node.js | **24.22.3** (LTS "Krypton") | 2026-11-10 | Angular 22 requires `^22.22.3 \|\| ^24.15.0 \|\| >=26.0.0`. 24 is the current LTS line. Pinned in `/.nvmrc`. |
| npm | 11.19.1 (ships with Node 24.22.3) | — | The CLI writes it to `packageManager`. |

### Dependencies

| Package | Version | Latest release | Why |
| --- | --- | --- | --- |
| `@angular/core`, `common`, `compiler`, `forms`, `platform-browser`, `router` | **22.3.0** | 2026-11-18 | Current stable major. New projects are zoneless by default (no `zone.js`). |
| `@angular/service-worker` | **22.3.0** | 2026-11-18 | Offline caching (ngsw). Version must match core. |
| `@angular/material`, `@angular/cdk` | **22.3.0** | 2026-11-18 | UI components and M3 theming for [04-design.md](../../specs/04-design.md). |
| `rxjs` | **7.8.2** | — | Angular peer (`^6.5.3 \|\| ^7.4.0`). |
| `tslib` | **2.9.1** | — | Angular runtime helper. |
| `dexie` | **4.4.7** | 2026-10-19 | IndexedDB wrapper and `liveQuery`. Actively maintained. |
| `@jsverse/transloco` | **8.4.0** | 2026-06-13 | Runtime i18n; peer `@angular/core >=16`. 9.0 is still alpha (9.0.0-alpha.4, 2026-09-26), so stay on 8.x. |
| `@fontsource-variable/nunito` | **5.3.0** | 2026-07-19 | Nunito variable font as local `woff2` files, bundled with the app (no font CDN). License: SIL OFL 1.1, confirmed in the package `LICENSE` (copyright The Nunito Project Authors, github.com/googlefonts/nunito). |

### Dev dependencies

| Package | Version | Latest release | Why |
| --- | --- | --- | --- |
| `@angular/cli`, `@angular/build`, `@angular/compiler-cli` | **22.3.0** | 2026-11-18 | Must match core. |
| `typescript` | **6.0.3** | — | Angular 22 requires `>=6.0 <6.1`. **Not 7.x** (latest on npm is 7.0.2, which Angular doesn't support yet). |
| `vitest` | **5.1.2** | 2026-11-25 | **Default test runner** of the Angular 22 CLI (`@angular/build:unit-test`). Karma is no longer the default. |
| `jsdom` | **31.0.1** | — | Default DOM environment for Vitest in new Angular 22 projects. |
| `fake-indexeddb` | **6.2.8** | — | IndexedDB in unit tests (R1-05). |
| `fast-check` | **4.11.0** | — | Property tests for the track picker (R1-08). |
| `eslint` | **10.16.0** | 2026-11-27 | Linting. |
| `@eslint/js` | **10.0.1** | — | ESLint's recommended rule set for the flat config; versioned separately from `eslint` (added in R1-02). |
| `angular-eslint` | **22.8.0** | 2026-11 | Angular lint rules. Peer: `eslint ^9 \|\| ^10`, `typescript-eslint ^8`. |
| `typescript-eslint` | **8.74.0** | — | Peer: `typescript >=4.8.4 <6.1.0`, so it works with TS 6.0.3. |
| `prettier` | **3.10.1** | 2026-11-12 | Formatting. |

### Only if R1-03 needs the iOS wrapper

| Package | Version | Latest release | Why |
| --- | --- | --- | --- |
| `@capacitor/core`, `@capacitor/cli`, `@capacitor/ios` | **8.6.3** | `latest` tag; 8.x patches still shipping (2026-11-27) | Native shell for iOS background audio. Don't install unless the R1-03 gate fails. |

## How this was checked

1. `npm view <pkg> version time engines peerDependencies deprecated` for every package. None is deprecated.
2. Node LTS from `nodejs.org/dist/index.json`. Installed 24.22.3 with nvm; the machine's previous default (24.11.1) is **too old for Angular 22**.
3. Generated a scratch project with `@angular/cli@22.3.0 new --defaults` to confirm the CLI's defaults: Vitest + jsdom, zoneless, `@angular/build:application`.
4. Installed the full pinned set above into that project. **No peer-dependency conflicts.**
5. `npm audit`: **0 vulnerabilities** (0 low, 0 moderate, 0 high, 0 critical) across the full dependency tree, including Capacitor.
6. `ng build` and `ng test --watch=false` passed in the scratch project.
7. M3 theme from seed colors: Angular Material 22.3.0 ships the `m3Theme` schematic (alias **`theme-color`**). Use it in R1-04:
   ```sh
   ng generate @angular/material:theme-color --primary-color=#5B45C9 --tertiary-color=#3AA79A --is-scss
   ```
   Options available: `primaryColor`, `secondaryColor`, `tertiaryColor`, `neutralColor`, `neutralVariantColor`, `errorColor`, `includeHighContrast`, `directory`, `isScss`. Map the design tokens on top of the generated palettes.

## Advisories

None open for the pinned versions as of 2026-11-27 (`npm audit` against the GitHub Advisory Database). Re-run `npm audit` in CI on every install, and repeat this check before each release.

## Consequences

- Everyone uses Node 24.22.3: run `nvm use` in the repo (reads `.nvmrc`).
- TypeScript stays on 6.0.x until Angular supports 7. Don't accept upgrade PRs that bump it alone.
- The R1-02 workspace scaffold uses these exact versions; `.npmrc` sets `save-exact=true`.
- The specs still say "the Angular CLI's default test runner"; that runner is Vitest.
