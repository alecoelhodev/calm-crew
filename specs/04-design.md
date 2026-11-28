# 04 · UI design (approved)

**Every view and page is built from the approved design.** Don't invent layouts, colors or components. If a screen isn't drawn yet, compose it from the patterns and tokens below, then add it to the canvas.

- **Source of truth:** design canvas "CalmCrew app screens": https://claude.ai/artifact/Toqgf3R9WpYwm88q3hKqz8 (approved 2026-11-27). The link is private; the owner shares it from the canvas's Share menu.
- **Reading it from an agent:** use the Artifact tool's `read` action on that URL with `path: "project/<Board>.dc.html"` (for example `project/Main.dc.html`). Each board is one HTML file with exact colors, sizes and copy.
- **If the canvas and this file disagree, the canvas wins.** Fix this file in the same change.
- **Changing the design:** update the canvas first, get approval, then update this file and the affected tasks.

## Tokens

Define these once as CSS custom properties in `apps/web/src/styles/_tokens.scss` and feed them into the Angular Material (M3) theme. Generate the M3 palettes from the seed colors; how to do that in the pinned Angular Material version is checked in R1-01. No hex values in component styles: always use the tokens.

### Parent mode
| Token | Value | Use |
| --- | --- | --- |
| `--cc-primary` | `#5B45C9` | Primary buttons, active nav pill, selection |
| `--cc-primary-container` | `#E9E4FB` / `#ECE8FC` | Header, tonal buttons, selected chips |
| `--cc-on-primary-container` | `#2E2380` | Text on the container |
| `--cc-surface` | `#F6F4FB` | Page background |
| `--cc-card` | `#FFFFFF` | Cards, lists, bottom nav |
| `--cc-ink` / `--cc-muted` | `#1F1B2E` / `#5B5670` | Text / supporting text (7:1 on white) |
| `--cc-outline` | `#D6D0EE` | Chip and outline borders |
| `--cc-sos` | `#C2393A` | **Only** SOS and 911 |
| `--cc-rumble` | `#F2C26B` border, `#FFF8E3` background, `#6B4A00` text | "Se está alterando" |
| `--cc-energy` | `#F28B66` (container `#FDE6DC`) | Energy-out playlist |
| `--cc-steady` | `#3AA79A` (container `#D7F2EE`, text `#134F48`) | Steady playlist |
| `--cc-calm` | `#9C8CE8` (container `#ECE8FC`) | Calm-down playlist |
| `--cc-success` | `#DDF3E3` / `#22663A` | "Sí", done states |

### SOS screens (calm and dark)
Background `#2A2150`, text `#FFFFFF`, secondary text `#D9D2F5`, breathing circle `#9C8CE8`. Energy buttons from high to low: `#F28B66`, `#F5A97A`, `#F2C26B`, `#7CC6B8`, `#B3A6F0`, with dark text `#1F1847`. Main action: a white pill with dark text.

### Child mode (colorful)
Bright, solid backgrounds per screen: green `#BDEB9F`, sky `#8ED3FF`, cream `#FFF3D6`, yellow `#FFE6A8`, lilac `#D9CCFF`, mint `#8EE0C9`, sand `#FFD98A`. Tile colors: `#FFC83D`, `#FF9F5A`, `#6CC4FF`, `#B892FF`, `#3CC97A`, `#FF5A4E`. Kiko and the coloring palette: `#E8413C`, `#FF9F5A`, `#FFC83D`, `#3CC97A`, `#2F80ED`, `#6CC4FF`, `#9B6BFF`, `#FF9EB0`.

### Type, shape, elevation
- **Font:** Nunito 400/600/700/800, **bundled with the app** (SIL Open Font License) so it works offline. No Google Fonts request at runtime.
- **Sizes:** title 26–30/800, heading 17–22/800, body 15–16, supporting 13.
- **Radius:** cards 20–24 px; pill buttons 26–36 px; chips 18–20 px; child tiles 36–44 px.
- **Parent elevation:** `0 1px 3px rgba(31,27,46,.06)` on cards; `0 4px 16px rgba(31,27,46,.08)` on the bottom nav.
- **Child "chunky" style:** 5–6 px white border plus a hard drop shadow `0 6px 0 rgba(31,27,46,.10)`.
- **Touch targets:** parent ≥ 48 px; child ≥ 88 px (main actions 96–150 px), never under 48 px.

## Layout patterns

| Pattern | Spec | Angular Material / CDK |
| --- | --- | --- |
| Parent tab screen | Title header + content + **pill bottom nav** (Prepárate · SOS · Reconecta · Ajustes). The active tab shows icon + label in a violet pill; the others are icons only; SOS is the red icon. | `mat-tab-nav-bar` styled as a pill, or `nav` + `mat-button` |
| Parent sub-screen | Back arrow · title · small red **SOS** pill on the right; primary action pinned at the bottom | `mat-toolbar`, `mat-flat-button` |
| SOS step | Dark full screen, step progress (3 bars), large white main pill at the bottom; close (×) top left | Custom component; no Material chrome |
| Child screen | Top: **home** (or small lock that opens the PIN pad) on the left, **speaker** (repeat prompt) on the right. Kiko in the content area. No text anywhere. | Custom components; `cdk` a11y only |
| Lists | White rounded cards, 48 px leading action, trailing drag handle | `mat-list` + `cdkDrag` |
| Choices | Chips with a colored dot for playlists; segmented control for 2–3 options | `mat-chip-listbox`, `mat-button-toggle-group` |

Icons are inline stroke SVGs (2 px, round caps). Don't use emoji. Build them as one `IconComponent` with named icons, or register them with `MatIconRegistry` from local SVG files.

## Kiko, the mascot (child mode, parent home header)

An original red parrot: blue-and-yellow wings with a green tip, a three-feather crest, white face patches, big eyes with a highlight, pink cheeks, a cream hooked beak, a tri-color tail. The canvas boards are `Loro` (component) and `KikoHoja` (design sheet). The name "Kiko" is a placeholder until the child picks one.

Built in R1-14 as `Kiko` (`apps/web/src/app/shared/kiko/kiko.ts`, `<calm-kiko>`), an inline SVG with these inputs:

| Input | Default | Notes |
| --- | --- | --- |
| `size` | 200 | Width in px; height = 1.2 × width |
| `body` | `#E8413C` | Body/head color; belly is a lighter tint |
| `perch` | false | Draws the branch with leaves |
| `say` | `note` | Bubble icon on tap: `note`, `heart`, `star` |
| `motion` | true | false = no idle motion |
| `interactive` | true | false = not tappable (decorative) |

Method `play()`: the hop (−22 px with a small tilt, 650 ms), two wing flaps, the beak opening, and the bubble shown for 1.8 s. It runs on tap and when a parent screen calls it (voice playback, check-in color chosen).

**Motion rules:** idle motion is slow and continuous (breathing bob 2.4 s, blink every 4.2 s, tail sway 3 s, head tilt 5 s). Nothing flashes or moves fast. With `prefers-reduced-motion: reduce` there is no idle motion and no hop; tapping only shows the bubble. Kiko never appears on SOS screens.

**Where Kiko appears and what he does:**
| Screen | Behavior |
| --- | --- |
| Child home | Large, on his branch; a tap plays the greeting |
| Kiko repite (Say it, hear it) | He "repeats" her recording. The voice choice changes him: robot = grey `#8FA3BF`, size 200; tiny = pink `#FF7A9A`, 150; giant = green `#3CC97A`, 240; normal = red, 210 |
| Check-in | Takes the color she picks and sends a heart |
| Coloring | Kiko outline is one of the coloring pages (17 regions) |
| Song timer | Inside the progress ring |
| Get-ready story | Peeks over the top of the story card |
| Day countdown | Sits next to the current step |
| PIN pad, parent home header | Small; decorative (`interactive: false` in the parent header) |

## Screen inventory

| Canvas board | Screen | Tasks |
| --- | --- | --- |
| `Main` | Parent home (Prepárate) | R1-04 |
| `Musica` | Playlists | R1-07 |
| `MusicaAnadir`, `MusicaGrabar`, `MusicaBiblioteca` | Add a track: file + tags, record, library (added 2026-11-28, **pending approval**) | R1-07 |
| `TemporizadorCancion` | Song-timer setup | R1-10 |
| `Preparate` | Get-ready templates and step editor | R2-01, R2-02 |
| `PlanEspera` | Waiting-day plan | R3-01 |
| `Rumbling` | Rumble suggestion + "¿Ayudó?" | R3-02 |
| `Reconecta` | 15-second log + week summary | R4-02, R4-03 |
| `Ajustes` | Settings, PIN, backup, safety text | R1-04, R1-06, R1-12 |
| `SosRespira` → `SosSeguridad` → `SosEnergia` → `SosMusica` | SOS flow | R1-09, R2-05, R4-04 |
| `Foundations` | Tokens and components sheet | R1-04 |
| `NinoInicio` | Child home | R1-06 |
| `NinoDilo` | Kiko repite | R1-11 |
| `NinoCheckin` | Check-in | R2-03 |
| `NinoColorear` | Coloring (Kiko page) | R2-04 |
| `NinoTemporizador` | Child song timer | R1-10 |
| `NinoPreparate` | Get-ready story | R2-02 |
| `NinoCuentaRegresiva` | Waiting-day countdown | R3-01 |
| `NinoSalir` | PIN pad | R1-06 |
| `Loro`, `KikoHoja` | Kiko component and sheet | R1-14 |
| `PinInicial` | First-run PIN setup | R1-06 |
| `CopiaSeguridad` | Backup (with password) and restore | R1-12 |
| `TarjetasSos` | Parent picks the 4 SOS cards | R2-05 |
| `HorarioEditor` | Picture-schedule editor (photo reminder, timers per step) | R3-03 |
| `NinoTemporizadorColor` | Coloring timer: Kiko fills with color over time | R2-06 |
| `NinoTarjetaCalma` | Child makes a calm card and records its name | R2-05 |
| `NinoHorario` | Child picture schedule | R3-03 |
| `NinoReconecta` | Draw how it felt / how it feels now (or say it) | R4-01 |
| `CuentaEntrar` | Login | R5-04 |
| `CuentaRegistro` | Consent screen | R5-04, R5-10 |
| `CuentaAjustes` | Account, sync, invite, export, delete | R5-04, R5-08, R5-09 |

Every screen in the task list now has a board. The account screens assume email + password; if R5-01 picks magic-link login, update `CuentaEntrar` first. Any new screen: compose it from the patterns above, add it to the canvas, and get approval before building.

## Copy

- Parent UI copy is short Spanish, as written on the canvas. Every string goes in `es.json`; the canvas text is the starting value.
- Rumble button label: **"Se está alterando"**. Stages in the log: **Alterándose / Crisis**.
- Child screens have no text. Every button has a Spanish `aria-label` and a spoken prompt.
