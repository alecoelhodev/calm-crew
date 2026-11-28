# 00 · Architecture

One installable Angular PWA that works fully offline for Releases 1–4. In Release 5, if other families join, it gets your own GraphQL API on MongoDB. Everything SOS needs is cached on the device, so it works with no signal.

## Stack

| Layer | Choice | Changed from MVP plan? |
| --- | --- | --- |
| App framework | Angular (standalone components, signals, strict TypeScript), installable PWA | Yes (was Next.js) |
| UI components | Angular Material (M3) + CDK, themed from the approved design ([04-design.md](04-design.md)); Nunito bundled locally; Kiko as a shared component | New |
| Offline assets | `@angular/service-worker` (ngsw): app shell, coloring SVGs, pictures, library audio cached at install | Yes (was Serwist/Workbox) |
| Language files | Transloco, runtime JSON files, `es` only at first, `en` later | Tool chosen |
| Local data | Dexie on IndexedDB; audio, image and drawing blobs stored as Blobs | No |
| Audio | `HTMLAudioElement` + Media Session API; Web Audio API for voice effects | No |
| Recording | MediaRecorder. No speech recognition, ever. | No |
| Coloring/drawing | Inline SVG with tap-to-fill regions; `<canvas>` for free drawing; `window.print()` | No |
| iOS fallback | Capacitor wrapper for iOS only, if R1-03 fails | No |
| API (R5) | NestJS + `@nestjs/graphql` (code-first, Apollo driver) | Yes (was Supabase) |
| Database (R5) | MongoDB via Mongoose | Yes (was Postgres + row-level security) |
| Access control (R5) | Guard + repository layer that requires `familyId` on every query | Yes (was row-level security) |
| Files (R5) | GridFS or S3-compatible storage, chosen in R5-01 | Yes |
| Encryption (R5) | Incident text fields encrypted with AES-256-GCM in the API, key from the host's secret manager | Mechanism |
| GraphQL client (R5) | Apollo Angular, used only by the sync service and account screens | New |
| Hosting | Decided in R5-01; Docker Compose for local dev | Open |

Versions are pinned in R1-01 (web) and R5-01 (api) after checking current releases and advisories.

## Repo layout

```
CalmCrew/
  package.json              npm workspaces root (lint, test, format scripts)
  apps/
    web/                    Angular PWA
      src/app/
        core/               db (Dexie), audio, i18n, pin, backup, service-worker glue
        shared/             UI primitives: big buttons, picture card, spoken prompt
        features/
          prepare/          playlists, timers, get-ready, check-in, coloring, waiting-day, schedule
          sos/              SOS flow, rumble button
          reconnect/        drawing, incident log, weekly summary
          child/            child-mode shell and its screens
      src/i18n/es.json        translations, bundled
      src/styles/             _tokens.scss, generated M3 palettes
      public/                 manifest, icons, audio/, coloring/, pictures/ (served and cached by ngsw)
    api/                    NestJS GraphQL API (created in R5-02)
  packages/
    domain/                 entity types, id helper, pure logic shared by web and api
  specs/
```

`packages/domain` holds the entity interfaces from [01-data-model.md](01-data-model.md) and pure functions such as the track picker. Keeping them there from Release 1 means the API in Release 5 uses the same shapes, so local records upload unchanged.

## Modes and routing

- `/` parent home with three tabs: **Prepárate**, **SOS**, **Reconecta**. A large SOS button is on every parent screen.
- `/sos` is reachable in one tap from the home-screen shortcut (manifest `shortcuts`).
- `/nino/**` is child mode. A route guard keeps you there until the 4-digit PIN is entered. Child mode has no text: every prompt is spoken and every choice is a picture, color or sound.

## UI design

All views follow the approved design in [04-design.md](04-design.md) (canvas "CalmCrew app screens"). Parent mode uses a soft violet theme. SOS screens are dark and calm. Child mode is bright and colorful, with Kiko the parrot as its guide. This replaces the MVP plan's "low-stimulation theme" for child mode, approved 2026-11-27, but the same limits still apply: no flashing, no confetti, no fast motion, and `prefers-reduced-motion` respected.

## Offline and data model

- **Releases 1–4:** all data lives in IndexedDB on the device. There is no login and nothing leaves the device. Backup to a file (R1-12) is the only protection against a cleared browser.
- **Every record** has a client-generated UUID v4 `id`, `createdAt`, `updatedAt` and `deletedAt` (soft delete). This lets Release 5 sync with idempotent upserts and no duplicate records.
- **Release 5 sync** (R5-08): a Dexie outbox records changes; the sync service sends them in batches through GraphQL `upsert*` mutations keyed by `id`. When both sides changed a record, the newer `updatedAt` wins. Retries are always safe.

## Security and privacy rules (apply to every task)

- Child mode loads no analytics, ads or third-party scripts. Parent mode in Releases 1–4 loads none either.
- Voice recordings never go to speech recognition and never leave the device before Release 5 sync is turned on.
- Don't put child data in URLs, `console` output, or error messages shown on screen.
- PINs are stored only as a salted hash (see R1-06); never stored in plain text.
- Photos are re-encoded on the device to strip EXIF before saving (R3-03); the API strips them again (R5-07).
- **Release 5:** authorization is enforced on the server for every resolver; GraphQL errors sent to clients are masked (no stack traces, DB errors or internal hosts); secrets come only from the host's secret manager; introspection is off in production; query depth and complexity are limited; batch inputs are size-capped.

## Biggest technical risk

iOS Safari limits background audio and storage for web apps. R1-03 tests SOS music with the screen locked on day 1–2. If it fails, wrap the app in Capacitor for iOS only and record the decision.
