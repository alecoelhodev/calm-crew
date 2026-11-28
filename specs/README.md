# CalmCrew specs

These are the task specs for building the app described in [`../CalmCrew MVP Plan.md`](../CalmCrew%20MVP%20Plan.md). Each task is sized for one agent session and ends with checks you can run yourself.

**How this differs from the MVP plan:** the app is built in **Angular**, and the backend is **your own GraphQL API on MongoDB** instead of Supabase. See [00-architecture.md](00-architecture.md).

## Assumptions to confirm

| Assumption | If wrong |
| --- | --- |
| The backend still arrives in **Release 5**. Releases 1–4 run on the device only, as in the MVP plan. The GraphQL contract and shared types are written now so local records upload unchanged later. | If you want the server sooner, R5-02/R5-03 move into Release 1 and R5-08 (sync) follows right after. |
| The GraphQL server is **NestJS + `@nestjs/graphql` (code-first, Apollo driver) + Mongoose**. The Angular client uses **Apollo Angular**. | Swap in GraphQL Yoga or Mercurius; only R5-02 and 02-graphql-schema.md change. |
| Hosting is decided before Release 5 (R5-01). The specs don't depend on a host: Docker Compose locally, config from environment variables. | — |
| The auth approach is decided in R5-01. | — |
| No package versions are pinned here. R1-01 checks current stable releases and security advisories and pins exact versions. | — |

Open questions carried over from the MVP plan (the phone is an **iPhone**, and the PWA passed the background-audio check, see ADR 0002): which Spanish she hears at home, a Spanish-speaking clinician to review the scripts, and whether other families will ever use the app.

## Cross-cutting docs

- [00-architecture.md](00-architecture.md): stack, repo layout, offline and sync model, security rules
- [01-data-model.md](01-data-model.md): entities, Dexie stores, Mongo collections and indexes
- [02-graphql-schema.md](02-graphql-schema.md): draft SDL and API rules for Release 5
- [03-content.md](03-content.md): music, scripts, coloring pages and prompts to produce
- [04-design.md](04-design.md): **the approved UI design**: tokens, layout patterns, Kiko the mascot, and the screen inventory. Every view is built from it.

## Task index

Status: `todo` · `doing` · `done` · `blocked`

### Release 1: SOS kit (weeks 1–2)
| ID | Task | Status |
| --- | --- | --- |
| R1-01 | [Version and advisory check, pin dependencies](release-1-sos-kit/R1-01-version-check.md) | done |
| R1-02 | [Workspace scaffold](release-1-sos-kit/R1-02-workspace-scaffold.md) | done |
| R1-03 | [Audio check on your phone (gate)](release-1-sos-kit/R1-03-audio-check.md) | done |
| R1-04 | [App shell, PWA, Spanish language file](release-1-sos-kit/R1-04-app-shell.md) | done (install on iPhone to confirm) |
| R1-14 | [Kiko mascot component](release-1-sos-kit/R1-14-kiko-mascot.md) (do right after R1-04) | done |
| R1-05 | [Local data layer (Dexie)](release-1-sos-kit/R1-05-local-data-layer.md) | done |
| R1-06 | [Child mode and PIN](release-1-sos-kit/R1-06-child-mode-pin.md) | done (PIN recovery deferred) |
| R1-07 | [Track library and three playlists](release-1-sos-kit/R1-07-playlists.md) | done (add-track boards pending approval; lock screen to check on iPhone) |
| R1-08 | [Slowing-sequence track picker](release-1-sos-kit/R1-08-track-picker.md) | done |
| R1-09 | [SOS flow](release-1-sos-kit/R1-09-sos-flow.md) | done (time it and lock the screen on the iPhone at R1-13; scripts need review) |
| R1-10 | [Song timer](release-1-sos-kit/R1-10-song-timer.md) | todo |
| R1-11 | [Say it, hear it](release-1-sos-kit/R1-11-say-it-hear-it.md) | todo |
| R1-12 | [Backup to a file and restore](release-1-sos-kit/R1-12-backup-restore.md) | todo |
| R1-13 | [Release 1 gate](release-1-sos-kit/R1-13-release-gate.md) | todo |

### Release 2: Calm every day (weeks 3–4)
| ID | Task | Status |
| --- | --- | --- |
| R2-01 | [Prep plan model and templates](release-2-calm-every-day/R2-01-prep-plan-model.md) | todo |
| R2-02 | [Get-ready activities](release-2-calm-every-day/R2-02-get-ready.md) | todo |
| R2-03 | [Daily check-in](release-2-calm-every-day/R2-03-daily-check-in.md) | todo |
| R2-04 | [Calm coloring](release-2-calm-every-day/R2-04-calm-coloring.md) | todo |
| R2-05 | [Calm cards](release-2-calm-every-day/R2-05-calm-cards.md) | todo |
| R2-06 | [Coloring timer](release-2-calm-every-day/R2-06-coloring-timer.md) | todo |

### Release 3: Plan ahead (weeks 5–6)
| ID | Task | Status |
| --- | --- | --- |
| R3-01 | [Waiting-day plan](release-3-plan-ahead/R3-01-waiting-day.md) | todo |
| R3-02 | [Rumble button](release-3-plan-ahead/R3-02-rumble-button.md) | todo |
| R3-03 | [Picture schedule](release-3-plan-ahead/R3-03-picture-schedule.md) | todo |

### Release 4: Learn what works (weeks 7–8)
| ID | Task | Status |
| --- | --- | --- |
| R4-01 | [Reconnect page](release-4-learn/R4-01-reconnect.md) | todo |
| R4-02 | [15-second incident log](release-4-learn/R4-02-incident-log.md) | todo |
| R4-03 | [Weekly summary](release-4-learn/R4-03-weekly-summary.md) | todo |
| R4-04 | [SOS favors tracks that helped (gate)](release-4-learn/R4-04-sos-learns.md) | todo |

### Release 5: Accounts and hardening (weeks 9–10, only if other families join)
| ID | Task | Status |
| --- | --- | --- |
| R5-01 | [Decisions: hosting, auth, file storage](release-5-accounts/R5-01-decisions.md) | todo |
| R5-02 | [GraphQL API scaffold](release-5-accounts/R5-02-api-scaffold.md) | todo |
| R5-03 | [Mongo collections and indexes](release-5-accounts/R5-03-mongo-collections.md) | todo |
| R5-04 | [Parent auth and consent](release-5-accounts/R5-04-auth-consent.md) | todo |
| R5-05 | [Family-scoped access control](release-5-accounts/R5-05-family-access.md) | todo |
| R5-06 | [Incident field encryption](release-5-accounts/R5-06-incident-encryption.md) | todo |
| R5-07 | [File uploads and private access](release-5-accounts/R5-07-file-uploads.md) | todo |
| R5-08 | [Offline sync](release-5-accounts/R5-08-sync.md) | todo |
| R5-09 | [Data export and account deletion](release-5-accounts/R5-09-export-delete.md) | todo |
| R5-10 | [Privacy policy, consent screen, accessibility](release-5-accounts/R5-10-privacy-a11y.md) | todo |
| R5-11 | [Security and clinician review](release-5-accounts/R5-11-reviews.md) | todo |

## Coverage: MVP features to tasks

| # | MVP feature | Tasks |
| --- | --- | --- |
| 1 | SOS flow | R1-08, R1-09 |
| 2 | Three playlists | R1-07 |
| 3 | Song timer | R1-10 |
| 4 | Say it, hear it (Kiko repite) | R1-11, R1-14 |
| 5 | Backup and restore | R1-12 |
| 6 | Get-ready activities | R2-01, R2-02 |
| 7 | Daily check-in | R2-03 |
| 8 | Calm coloring | R2-04 |
| 9 | Calm cards | R2-05 |
| 10 | Coloring timer | R2-06 |
| 11 | Waiting-day plan | R2-01, R3-01 |
| 12 | Rumble button | R3-02 |
| 13 | Picture schedule | R3-03 |
| 14 | Reconnect page | R4-01 |
| 15 | Incident log and weekly summary | R4-02, R4-03 |

## Conventions

- **One task, one session, one branch.** Read the task, 00-architecture.md and the relevant part of 01-data-model.md before starting.
- **Always build views and pages from the approved design** ([04-design.md](04-design.md) and the canvas boards named in the task's **Design** line). Use the design tokens and Angular Material components listed there; don't invent layouts, colors or components. A screen that isn't drawn yet is composed from the documented patterns and added to the canvas for approval. A UI task is done only when the screen matches its board side by side.
- **Done means:** every acceptance check passes, tests pass (`npm test`), lint passes (`npm run lint`), and the status above is updated.
- **All child-facing text and audio is in Spanish**, and every phrase lives in `apps/web/src/i18n/es.json` (bundled into the app so it works offline). `npm run lint` fails on hard-coded template text and on raw colors in component styles. No hard-coded UI strings.
- **No network calls in Releases 1–4.** The only requests the app makes are for its own cached assets.
- **Tests** cover new logic, bug fixes and edge cases; skip trivial wiring.
- **Human review** of every auth, data-access and upload change before merging.

## Task template

```markdown
# Rn-xx: Title
**Release:** n · **Depends on:** … · **MVP plan ref:** section name
**Design:** [04-design.md](../04-design.md) · canvas boards `BoardName` (or "not drawn yet; compose from …")

## Goal
One or two sentences on what the user can do when this is done.

## Scope
- Files/modules to create or change

## Out of scope
- …

## Acceptance checks
- [ ] Runnable command or manual step with expected result

## Tests
- …

## Notes / risks
- …
```
