# CalmCrew MVP Plan

Nov 27, 2026 · @Alexson

## Overview

The MVP is an offline web app (PWA) that helps a parent and a 5-year-old with ADHD prevent meltdowns early and get through them faster, using her music, coloring and her own voice as the calming tools, and preparing her ahead of the moments that set off meltdowns. Everything she hears and sees is in Spanish. Release 1 is a personal SOS kit for your family, usable at home after about 2 weeks; a new release follows every 2 weeks, and other families join only after Release 5.

The app follows the meltdown cycle in three tabs:

- **Prepare** (calm stage): daily music-and-color check-in, personal playlists, song and coloring timers for transitions, get-ready activities before everyday moments like lunch, and waiting-day plans for exciting events like going out for ice cream.
- **SOS** (rumble and peak): a rumble button for early signs, and a crisis flow that calms the parent first, then plays a playlist that slows down step by step, with picture choices for the child.
- **Reconnect** (recovery): a "draw how it felt" page, a 15-second incident log, and a weekly summary.

Release 1 succeeds if you reach for SOS or the song timer at home at least once a week and it starts music within 3 taps. Later, a pilot with other families succeeds if they report fewer full meltdowns or faster recovery after 6 weeks. Measures are in Testing and pilot.

## Assumptions and open decisions

The plan assumes the items below. Each one changes scope if it turns out wrong, so confirm them before Phase 0 ends.

| Assumption | What it changes | Status |
| --- | --- | --- |
| Child is 5 and does not read yet | Child mode has no text at all: every prompt is spoken, every choice is a picture, color or sound | Confirmed |
| She loves hearing her own words played back in a funny voice | "Say it, hear it" is a core child feature from Release 1, and her voice appears in check-ins, calm cards and recovery | Confirmed |
| You test it yourself first, then add features in small releases | Releases 1–4 run only on your device, with no accounts or server; the server comes in Release 5, before anyone else joins | Confirmed |
| One or two devices (your phone, maybe a shared tablet) | Until Release 5, data stays on the device where it was made, so Release 1 includes backup to a file | To confirm: which devices |
| Spanish is the primary language; English later | Scripts, prompts and recordings are written and recorded in Spanish, not translated; every phrase lives in a language file from day 1 so English can be added later | Confirmed; regional variety to confirm |
| Music comes from your own audio files, your voice recordings and a royalty-free calm library | Streaming services limit tempo control and add licensing and account work | To confirm: streaming needed? |
| You build with AI coding agents, one task at a time | The roadmap is split into small tasks with checks you can run | Assumed |
| The app is support, not treatment | No diagnosis, medication or dosing features, so it is not a medical device | Hard rule |

Open questions:

- [ ] Is your phone an iPhone or Android? On iPhone, the locked-screen audio check moves to day 1.
- [ ] Which Spanish does she hear at home (for example Mexican, Colombian, Rioplatense, Spain)? It sets the words in the scripts and the text-to-speech voice.
- [ ] Is there a child psychologist or OT who works in Spanish and can review the SOS scripts? Recommended before you rely on them, required before other families join.
- [ ] Will other families ever use it, or is it for your family only? If only yours, Release 5 may never be needed.

## Users and modes

One parent account owns the family and everything in it. The child never creates an account or logs in; child mode is a locked view opened from the parent's session.

|  | Parent mode | Child mode |
| --- | --- | --- |
| Who | Parents and caregivers (up to 2 in MVP) | One child profile in MVP |
| How it opens | Email login; 4-digit PIN to leave child mode | One tap from parent mode, or the home-screen icon on a shared tablet |
| Interface | Short text, fast one-handed use, large SOS button always visible | No text at all: every prompt spoken, every choice a big picture, color or sound; a mic button for her voice |
| Main jobs | Set up playlists, timers, outing plans; run SOS and rumble flows; log and review | Check in with a color and song; play calm songs; color; choose a calm card; draw feelings |
| Can change settings | Yes | No |

The two modes meet at three points. The parent starts a song timer or calm sequence and hands over the device. The child's check-ins and calm-tool use appear in the parent's log. And the child's own calm cards and drawings show up as the picture choices in SOS.

## MVP scope

The MVP ships 15 features in four releases you can use at home, two weeks apart; Release 1 alone covers a real meltdown. Release 5 adds accounts and security work, and only matters if other families will use the app.

| # | Feature | Release | Mode | Works offline |
| --- | --- | --- | --- | --- |
| 1 | SOS flow: parent breathing, safety check, slowing playlist, spoken scripts, 4 preset picture choices | 1 | Both | Yes |
| 2 | Three playlists: energy-out, steady, calm-down (your audio files, your voice, library tracks) | 1 | Both | Yes |
| 3 | Song timer: "cuando termine la canción, nos ponemos los zapatos" | 1 | Both | Yes |
| 4 | Say it, hear it: she holds a big mic button, says anything, and hears it back in a robot, tiny or giant voice | 1 | Child | Yes |
| 5 | Backup to a file and restore | 1 | Parent | Yes |
| 6 | Get-ready activities: a 2–3 minute spoken picture sequence before an everyday moment (lunch, bath, leaving the house, bedtime) | 2 | Both | Yes |
| 7 | Daily check-in: tap a color, say how she feels, hear it back | 2 | Child | Yes |
| 8 | Calm coloring: simple pattern pages with tap-to-fill, steady songs, printable | 2 | Child | Yes |
| 9 | Calm cards she colors and labels with her own voice; they replace the preset SOS pictures | 2 | Child | Yes |
| 10 | Coloring timer: a picture fills with color as time runs out | 2 | Child | Yes |
| 11 | Waiting-day plan for an exciting event (like ice cream this afternoon): a picture countdown of the day, small activities while she waits, a plan B, and the outing rules | 3 | Both | Yes |
| 12 | Rumble button: one suggested move, ranked by what worked before | 3 | Parent | Yes |
| 13 | Picture schedule for one routine, using your own photos | 3 | Both | Yes |
| 14 | Reconnect page: draw how it felt, or say it | 4 | Child | Yes |
| 15 | 15-second incident log and weekly summary | 4 | Parent | Yes |

Deferred to v2:

- Trigger radar (nudges when risk factors stack up), once 4+ weeks of logs exist per family.
- Daily 5-minute music "special time" sessions.
- Fill-in coloring reward picture.
- Live push from the parent's phone to the child's device, plus a one-tap text to a co-parent.
- Streaming-service playlists, more languages, more child profiles per family.

## Key user flows

SOS is the flow that must work perfectly; the others prevent families from needing it.

**Daily check-in (child, 20 seconds)**

1. Child opens child mode and taps a color.
2. Child taps one of three song snippets: slow, steady, buzzy.
3. The app plays a matching song from the child's playlist and saves the check-in.

**Transition with a song or coloring timer (parent starts, child watches)**

1. Parent taps the routine step and picks "song timer" or "coloring timer."
2. The child sees and hears the timer; the picture fills or the song plays.
3. At the end, the next picture card appears with an audio prompt.

**Rumble button (parent, 10 seconds)**

1. Parent taps "Rumbling" on the home screen.
2. The app shows one suggested move, ranked by what helped this child before, with a second option one swipe away.
3. A minute later the app asks one question: "Did it help?" The answer updates the ranking.

**Get ready before an everyday moment (child, 2–3 minutes; lunch as the example)**

1. You tap "Prepárate" and pick "Almuerzo," or it opens on its own at a time you set, such as 10 minutes before lunch.
2. A picture story, spoken in your voice, shows what will happen: "Primero nos lavamos las manos, luego nos sentamos, comemos, y después jugamos." She taps to move to each card.
3. One minute of calm-body activity: breathing with a steady song.
4. One choice that gives her control, such as her helper job (poner las servilletas) or her cup color.
5. She rehearses with her voice: she records "Yo puedo quedarme sentada" and hears it back in her favorite voice.
6. A song timer counts down to the moment.

**Waiting-day plan for an exciting event (together; ice cream this afternoon as the example)**

1. In the morning you create the plan: the event, its time, and when to tell her. Telling her later shortens the wait.
2. When it's revealed, child mode shows a picture countdown of the day: "Primero la escuela, luego el almuerzo, luego la siesta, ¡y después helado!" Each finished step fills with color.
3. Short waiting activities, a few minutes each, spread through the day: color an ice-cream page, choose and record her flavor order, listen to her waiting song.
4. A plan B card, practiced ahead: "Si la heladería está cerrada, vamos al parque," so a change is not a shock.
5. Just before leaving: the rules as spoken picture cards, and her outing song, available offline.

**Reconnect (after calm returns)**

1. Child gets the "draw how it felt, draw how it feels now" page.
2. Parent sees one problem-solving question to ask and saves the 15-second log.

**SOS (parent and child, 3 taps to music)**

&#91;embedded content: SOS flow · 7 steps, 2 decisions\]

The safety check always comes before music. Breathing for the parent can be skipped with one tap, so music starts within 3 taps. The playlist steps down in tempo as the loop repeats.

## Technical architecture

Build one installable web app (PWA) in TypeScript, on a managed backend, so a single developer working with AI agents can ship it. Everything SOS needs is cached on the device, so it works with no signal.

&#91;embedded content: CalmCrew architecture · device and server\]

The device never talks to the database directly for incident data; every write goes through server code that checks the family and encrypts.

Releases 1–4 use only the left box: no server, no login, nothing leaves the device. Release 5 adds the API, database, file storage and login on the right.

Say it, hear it records with the browser's microphone (MediaRecorder) and changes the voice on the device with the Web Audio API (pitch and speed). It uses no speech recognition: in some browsers that sends audio to the browser maker's servers, and the feature doesn't need words, only her voice. Spoken prompts are recorded in your voice, with the device's built-in text-to-speech as a fallback.

| Layer | Recommendation | Why |
| --- | --- | --- |
| App framework | Next.js (React, TypeScript) as a PWA | One codebase for phone, tablet and desktop; well known to coding agents |
| Offline | Service worker (Serwist or Workbox) caching the SOS flow, playlists, coloring pages and pictures | SOS must work in a store with no signal |
| Offline writes | IndexedDB queue (Dexie or idb), each record with a client-generated id, synced with upserts | Retries never create duplicate logs |
| Audio | HTML audio element plus the Media Session API | Plays through lock screen and headphones where the OS allows |
| Coloring | SVG pages with tap-to-fill regions; HTML canvas for free drawing; browser print for paper copies | No extra library needed |
| Backend | Supabase: Postgres, Auth, private Storage, row-level security | Fewer moving parts; access rules enforced in the database |
| Encryption | Incident fields encrypted in server code with a key from the host's secret manager | Logs unreadable even with database access |
| Hosting | Vercel or similar, in a US region for a US pilot | Simple deploys, preview links for testing |

I couldn't check current versions, maintenance status or known security issues for these libraries from here. Before Phase 0, confirm each one's current stable release and open security advisories, then pin exact versions.

The biggest technical unknown is iOS. Safari limits background audio and storage for web apps, so test SOS music with the screen locked in week 1. If it fails, wrap the same app in a thin native shell (for example Capacitor) for iOS only.

## Data model

Every row belongs to one family, and the server checks that the logged-in parent belongs to that family on every read and write. The child has a profile, not a login.

| Table | Key fields | Notes |
| --- | --- | --- |
| family | id, created\_at, consent\_version, consent\_at | One per account; holds parental consent record |
| parent | id, family\_id, email, pin\_hash | PIN hashed (argon2 or bcrypt), never stored plain |
| child | id, family\_id, nickname, age\_band, calm\_color | Nickname and age band only: no full name, birthdate or photo of the child |
| track | id, family\_id (null for library), title, bpm, energy (1–5), source (library / recording / upload), file\_key | BPM and energy drive the slowing sequence |
| playlist | id, child\_id, kind (energy\_out / steady / calm), track\_ids in order | Exactly three per child in MVP |
| check\_in | id, child\_id, at, color, track\_id | Feeds the mood calendar |
| picture | id, family\_id, kind (schedule / calm\_card / drawing / coloring), file\_key | Private storage; signed URLs that expire |
| routine | id, child\_id, name, steps (picture\_id, label, minutes) | One routine in MVP |
| outing\_plan | id, child\_id, place, card\_ids, outing\_track\_id | Three cards per plan |
| incident | id, child\_id, at, stage (rumble / peak), place, before, what\_happened, what\_helped, track\_id, recovery\_minutes | Most sensitive table; encrypted at the field level |
| move\_outcome | id, child\_id, move, helped (yes / no) | Ranks rumble-button suggestions |

The weekly summary is computed from incident and move\_outcome, not stored. Offline writes are queued in the browser and synced with a client-generated id, so a retry never creates duplicates.

In Releases 1–4 these tables live in the browser's IndexedDB on your device, with the same ids, so Release 5 can upload them unchanged. The family, parent and consent tables wait for Release 5. The voice feature adds one table:

| Table | Key fields | Notes |
| --- | --- | --- |
| voice\_clip | id, child\_id, purpose (play / check\_in / calm\_card / reconnect), audio\_blob, effect (robot / tiny / giant / none), created\_at | Stays on the device; uploaded only if you turn on sync in Release 5 |

Clearing the browser deletes device data, which is why backup to a file ships in Release 1.

Get-ready activities and waiting-day plans add one table:

| Table | Key fields | Notes |
| --- | --- | --- |
| prep\_plan | id, child\_id, kind (get\_ready / waiting\_day), moment (almuerzo, baño, salida…), event\_at, reveal\_at, steps in order (story\_card, breathing\_song, choice, voice\_rehearsal, coloring, plan\_b, rules, song\_timer) | Built from templates; you can reorder steps and record your own story cards |

## Privacy, safety and compliance

The app collects a child's mood and behavior data, and Releases 1–4 keep all of it on your own device. Before any other family joins in Release 5, it must meet COPPA (US), and GDPR plus the UK Children's Code if you open it outside the US. Have a lawyer review the consent flow and privacy policy before any family outside your own joins.

**Privacy**

- Verifiable parental consent at sign-up, recorded with the policy version.
- Collect the minimum: nickname and age band for the child, no location history, no contacts, no face photos. Her voice recordings stay on the device and are never sent for speech recognition.
- No ads, no third-party analytics or tracking scripts anywhere in child mode. Parent-mode analytics only from a privacy-first tool you host or that signs a data agreement.
- Encryption in transit (TLS) and at rest; field-level encryption for incident logs.
- Uploaded images and audio in private storage behind short-lived signed URLs. Check file type and size on the server, strip photo metadata (EXIF location) before storing.
- Parent can export all family data and delete the account; deletion removes files too, within 30 days.
- Never put child data in URLs, browser logs or error messages shown on screen.

**Safety**

- The SOS safety check always shows: move to a safe place first. If anyone is in danger, call emergency services (911 in the US); for a mental-health crisis, call or text 988.
- Clear statement in the app and store listing: CalmCrew supports families and does not diagnose or treat ADHD. No medication features.
- Headphone volume capped in child mode.
- Calm music and calm cards can never be taken away as a consequence; the app has no setting to do so.
- SOS scripts reviewed by a child psychologist or OT before the pilot.

**Accessibility**

- WCAG 2.2 AA in parent mode; in child mode, audio for every prompt, large touch targets (48 px or more), a low-stimulation theme, and no flashing animation.

## Content plan

Content is as much work as code: the MVP needs about 30 music tracks, 20 scripts and 15 coloring pages before the pilot.

| Content | MVP amount | Source | Owner check |
| --- | --- | --- | --- |
| Calm-library music tracks, tagged with BPM and energy 1–5 | 30 tracks: 10 energy-out (110–130 BPM), 10 steady (80–100), 10 calm-down (55–75) | Royalty-free library with a written license allowing app use, or commissioned | License covers in-app streaming and offline caching |
| Parent breathing guide | 1 audio track, 60 seconds, 4-in / 6-out pace | Recorded in-house | Clinician review |
| SOS scripts | 2–3 lines per step, ages 5–7 first, all spoken aloud; ages 8–10 later | Written from PCIT and emotion-coaching principles | Clinician review |
| Public-place scripts | 6 lines: store, restaurant, car, plane, waiting room, plus one line for bystanders | Written in-house | Clinician review |
| Rumble moves | 8 moves: two choices, cut the demand, energy-out song, movement break, snack check, quiet spot, calm coloring, hug offer | Written from parent-training practice | Clinician review |
| Calm coloring pages | 10 simple patterns (mandala, waves, stars, animals), SVG with fillable regions, also PDF | Drawn or commissioned; original art only | No copyrighted characters |
| Coloring-timer pictures | 5 pictures | Same as above | Same |
| Child UI audio prompts | About 25 short prompts | Recorded in your voice, with device text-to-speech as fallback | Read by a child-friendly voice |

The slowing SOS sequence picks tracks by stepping BPM down: start at the closest track to the energy level the parent selects, then step about 10–15 BPM lower every 1–2 tracks until the calm-down list. Moving between tracks avoids audio time-stretching, which sounds unnatural to children and adds code risk. A family can replace any library track with their own songs if they tag the energy level themselves.

All content is written and recorded in Spanish, not translated from English. Preparation needs its own set:

| Content | MVP amount | Source | Owner check |
| --- | --- | --- | --- |
| Get-ready templates | 4: almuerzo, baño, salir de casa, hora de dormir | Written in Spanish, story cards spoken in your voice | Clinician review |
| Waiting-day templates | 2: salida especial (helado, parque) and visita | Same | Clinician review |
| Event coloring pages | 6: helado, plato de comida, bañera, parque, cama, zapatos | Original art | No copyrighted characters |

## Build roadmap

Release 1 is an SOS kit you use at home after 2 weeks; each release after it adds features every 2 weeks, shaped by what you learn using the last one. Each task is sized for one agent session and ends with a check you can run yourself.

&#91;embedded content: CalmCrew releases · 4 home releases, accounts, pilot, 3 gates\]

If a gate fails, fix it before the next release: the first gate can change the app shell, and the second decides whether Release 5 is needed at all.

**Release 1: SOS kit (weeks 1–2, your device only)**

- [ ] Audio check on your phone, days 1–2: a test page plays a 5-minute playlist offline with the screen locked. If it fails on iPhone, decide on the native shell now.
- [ ] App shell in Spanish, with every phrase in a language file so English can be added later: installable PWA, home-screen shortcut straight to SOS, child mode with a 4-digit PIN to exit.
- [ ] Three playlists from your audio files and voice recordings, cached for offline use.
- [ ] SOS flow: parent breathing (skippable), safety check with 911 and 988, slowing playlist, spoken Spanish scripts for age 5, four preset picture choices. Done when music starts in 3 taps in airplane mode.
- [ ] Slowing-sequence track picker with unit tests: always ends on calm-down tracks, never jumps up in tempo.
- [ ] Song timer.
- [ ] Say it, hear it: hold the mic, let go, hear it back in a robot, tiny or giant voice. Done when nothing is sent over the network (check the browser's network tab).
- [ ] Backup to a file and restore. Done when a restore on a fresh browser brings back playlists and recordings.

**Release 2: Calm every day (weeks 3–4)**

- [ ] Get-ready activities: 4 Spanish templates (almuerzo, baño, salir de casa, hora de dormir), with an optional start at a set time by notification where the phone allows it. Done when you can run one end to end in under 3 minutes.
- [ ] Daily check-in: tap a color, say how she feels, hear it back.
- [ ] Calm coloring: 10 SVG pattern pages with tap-to-fill, steady songs, printable.
- [ ] Calm cards she colors and labels with her voice; they replace the preset SOS pictures.
- [ ] Coloring timer.

**Release 3: Plan ahead (weeks 5–6)**

- [ ] Waiting-day plan: day countdown with a reveal time, waiting activities, a plan B card, outing rules and an offline outing song. Done when a plan made in the morning runs all day with no network.
- [ ] Rumble button with 8 moves and the "Did it help?" follow-up.
- [ ] Picture schedule for one routine with your photos, metadata stripped.

**Release 4: Learn what works (weeks 7–8)**

- [ ] Reconnect page: draw how it felt, or say it.
- [ ] 15-second incident log and weekly summary.
- [ ] SOS favors the tracks your logs show helped.

**Release 5: Accounts and hardening (weeks 9–10), only if other families will use it**

- [ ] Server, parent login with consent screen, sync between your devices, encrypted incident logs.
- [ ] Access test: a second family cannot read the first family's data.
- [ ] Data export and account deletion, privacy policy, accessibility pass.
- [ ] Security review of auth, access checks, uploads and logging; clinician review of all scripts.

**Pilot (weeks 11–16)**: 10–20 families for 6 weeks.

## Testing, pilot and success metrics

You test every release at home from week 3. Other families join only after Release 5, for a 6-week pilot with 10–20 families.

**Testing before the pilot**

- Automated tests for the parts that must never fail: the slowing-sequence track picker, offline queue and sync without duplicates, family-level access checks on every endpoint, PIN lockout, and data deletion.
- Manual tests of SOS in airplane mode on one iPhone and one Android phone, with the screen locked mid-playlist.
- A timed test: SOS must start playing within 3 taps and 5 seconds of opening the app.
- Watch your daughter use child mode with no help after each release; before the pilot, repeat with 5 other children.

**Pilot measures**

| Measure | How collected | Target by week 6 |
| --- | --- | --- |
| Full meltdowns per week | Incident log (stage = peak) | Down from the family's own week 1–2 baseline |
| Rumble catches vs. full meltdowns | Incident log | More rumble-stage logs than peak logs |
| Recovery time | Incident log, recovery\_minutes | Shorter than baseline |
| Parenting stress | Parenting Stress Index Short Form (licensed) or a free scale your clinician suggests, at start and end | Lower score at end |
| Weekly use | App events, parent mode only | 70% of families use SOS, rumble or a timer at least once a week |
| Usability | System Usability Scale, parent, week 6 | 70 or higher |

A weekly 10-minute call or form with each family captures what the numbers miss, especially which songs and coloring pages actually help.

## Risks and mitigations

The biggest risk is not technical: it is a parent fumbling with a phone mid-meltdown. Every SOS design decision is tested against "3 taps, 5 seconds, one hand."

| Risk | Impact | Mitigation |
| --- | --- | --- |
| SOS too slow or complex in a real meltdown | Families stop trusting the app | 3-tap rule, large button on every parent screen, home-screen shortcut, rehearsal mode used when calm |
| Music or coloring overstimulates instead of calming | Meltdown gets worse | Log what helped per track; rumble ranking learns per family; easy swap of any track |
| App becomes more screen time | Undercuts the goal | Short child sessions, audio-first SOS, printable coloring as default at home |
| Music licensing problems | Takedown or legal cost | Written license for every library track; family uploads stay private to that family |
| Child data breach | Serious harm, legal exposure | Minimal data, field-level encryption, server-side access checks, security review before pilot |
| iOS limits on offline audio and background play in web apps | SOS music stops when screen locks | Test early in Phase 0; if it fails, wrap the PWA in a thin native shell (for example Capacitor) for iOS |
| Scripts give unhelpful or unsafe advice | Harm and loss of trust | Clinician review, plain safety step, no medical claims |
| Agent-written code with hidden security gaps | Data exposure | Small tasks, human review of every auth and data change, automated access-check tests |
| Preparing too early or too often raises anticipation instead of calming it | She asks "¿ya?" all day; more meltdowns on waiting days | Reveal-time setting, activities of a few minutes, plan B practice; compare waiting days with other days in the log |
| Spanish text-to-speech voice is missing or sounds wrong on the device | Prompts she can't follow or finds strange | Record prompts in your voice; text-to-speech only as a fallback |
