# R1-01: Version and advisory check, pin dependencies
**Release:** 1 · **Depends on:** — · **MVP plan ref:** Technical architecture

## Goal
Know the exact versions you build on, and that none of them has open security problems, before writing any code.

## Scope
- Check the current stable version, maintenance status and open security advisories for: Angular (CLI, core, `@angular/service-worker`), Angular Material and CDK (and how that version generates an M3 theme from seed colors, for [04-design.md](../04-design.md)), Dexie, Transloco, the Angular CLI's default test runner, ESLint (`angular-eslint`), Prettier, Capacitor (in case R1-03 needs it).
- Sources: npm registry (`npm view <pkg> version time`), GitHub releases and security advisories, `npm audit` after install.
- Nunito font: get the files from the official source, confirm the SIL Open Font License, and plan to bundle them (no runtime font CDN).
- Write `docs/adr/0001-web-stack-versions.md`: package, pinned version, date checked, why it was chosen, any advisories.

## Out of scope
- API packages (NestJS, Mongoose, Apollo); checked in R5-01.

## Acceptance checks
- [ ] ADR lists every package above with an exact version (no `^` or `~`) and the date checked.
- [ ] Any package with an unresolved high or critical advisory is flagged, with an alternative or a reason to accept it.
- [ ] Angular's supported Node version is recorded; `.nvmrc` matches it.

## Notes / risks
- Don't rely on memory for versions; check each one live.
