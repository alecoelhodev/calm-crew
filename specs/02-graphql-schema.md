# 02 · GraphQL schema (draft, Release 5)

This is the API contract for Release 5. It is written early so that the entity shapes in `packages/domain` already match it. Built code-first with `@nestjs/graphql`; the SDL below is what the generated schema should look like. Auth-related types are filled in after R5-01.

## Draft SDL

```graphql
scalar DateTime

enum Energy { ONE TWO THREE FOUR FIVE }
enum PlaylistKind { ENERGY_OUT STEADY CALM }
enum TrackSource { LIBRARY RECORDING UPLOAD }
enum IncidentStage { RUMBLE PEAK }

type Track {
  id: ID!
  title: String!
  bpm: Int!
  energy: Int!            # 1–5
  source: TrackSource!
  fileKey: String
  durationSec: Int
  updatedAt: DateTime!
  deletedAt: DateTime
}

type Playlist { id: ID! childId: ID! kind: PlaylistKind! trackIds: [ID!]! updatedAt: DateTime! deletedAt: DateTime }

type Incident {
  id: ID!
  childId: ID!
  at: DateTime!
  stage: IncidentStage!
  place: String
  before: String          # decrypted for the owning family only
  whatHappened: String
  whatHelped: String
  trackId: ID
  recoveryMinutes: Int
  updatedAt: DateTime!
  deletedAt: DateTime
}

# Child, VoiceClip, Picture, CheckIn, ColoringProgress, PrepPlan, Routine, MoveOutcome
# follow the same pattern: every field from 01-data-model.md plus updatedAt and deletedAt.

type ChangeSet {
  tracks: [Track!]!
  playlists: [Playlist!]!
  incidents: [Incident!]!
  # … one list per entity
  serverTime: DateTime!   # the client stores this as its next `since`
}

type UpsertResult {
  id: ID!
  status: UpsertStatus!   # APPLIED | STALE (server copy is newer) | REJECTED
  serverUpdatedAt: DateTime!
}
enum UpsertStatus { APPLIED STALE REJECTED }

type WeeklySummary {
  weekStart: DateTime!
  rumbleCount: Int!
  peakCount: Int!
  avgRecoveryMinutes: Float
  topMoves: [String!]!
  topTracks: [ID!]!
}

type Query {
  me: Parent!
  changesSince(since: DateTime): ChangeSet!
  weeklySummary(childId: ID!, weekStart: DateTime!): WeeklySummary!
  libraryTracks: [Track!]!
}

input TrackInput { id: ID! title: String! bpm: Int! energy: Int! source: TrackSource! fileKey: String durationSec: Int updatedAt: DateTime! deletedAt: DateTime }
input IncidentInput { id: ID! childId: ID! at: DateTime! stage: IncidentStage! place: String before: String whatHappened: String whatHelped: String trackId: ID recoveryMinutes: Int updatedAt: DateTime! deletedAt: DateTime }
# … one input per syncable entity

type Mutation {
  upsertTracks(input: [TrackInput!]!): [UpsertResult!]!
  upsertPlaylists(input: [PlaylistInput!]!): [UpsertResult!]!
  upsertIncidents(input: [IncidentInput!]!): [UpsertResult!]!
  # … one per syncable entity

  requestUploadUrl(kind: FileKind!, contentType: String!, sizeBytes: Int!): UploadTicket!
  exportFamilyData: ExportTicket!
  deleteAccount(confirm: String!): Boolean!
}
```

## Rules for every resolver

| Rule | How |
| --- | --- |
| Authentication | A global guard rejects any request without a valid session. The only public operations are login and sign-up (defined in R5-04). |
| Family scope | `familyId` comes from the session context only. Inputs have no `familyId` field. |
| Idempotent writes | `upsert*` uses `_id` = client `id`; replaying the same batch returns the same results and creates no duplicates. |
| Conflict | If the stored `updatedAt` is newer than the input, return `STALE` with no write. |
| Batch limit | Max 100 items per `upsert*` call; reject larger inputs with a validation error. |
| Validation | `class-validator` on every input: string length caps, enums, `energy` 1–5, `bpm` 30–200, UUID format for ids. |
| Query limits | Depth limit (for example 6) and a complexity limit; introspection and the playground are off in production. |
| Errors | A formatter returns only `{ message, code }` with safe messages. Stack traces, Mongo errors and hostnames go to server logs only. |
| Logging | Server logs never include incident text, voice data or emails in plain text. |
| Files | Files never go through GraphQL. `requestUploadUrl` returns a short-lived URL after checking type and size (R5-07). |
