# R1-14: Kiko mascot component
**Release:** 1 · **Depends on:** R1-04 · **MVP plan ref:** Users and modes (child mode)
**Design:** [04-design.md › Kiko](../04-design.md#kiko-the-mascot-child-mode-parent-home-header) · canvas boards `Loro`, `KikoHoja`

## Goal
Kiko, the parrot, is one reusable Angular component that every child screen (and the parent home header) uses. He moves gently, reacts when tapped, and stays still when the phone asks for reduced motion.

## Scope
- `apps/web/src/app/shared/kiko/kiko.ts` (`<calm-kiko>`; standalone, `OnPush`, signal inputs; Angular 22 file naming without `.component`): inline SVG copied from the `Loro` board geometry (viewBox `0 0 200 240`).
- Inputs: `size`, `body`, `perch`, `say`, `motion`, `interactive` (defaults in 04-design.md). Belly color = `body` lightened 35%.
- Public `play()`: the hop, wing flaps and beak opening via the Web Animations API on the SVG groups (`transform-box: fill-box` with the transform origins from the board); the bubble shows for 1.8 s.
- Idle motion: SVG `animateTransform`/`animate` or CSS keyframes with the durations in 04-design.md.
- Reduced motion: read `matchMedia('(prefers-reduced-motion: reduce)')` and react to changes; with it on, no idle motion and no hop, but the bubble still shows.
- Accessibility: a `<button>` with `aria-label` "Kiko, el loro" when interactive; `aria-hidden` and no button when not.
- Tap plays a short spoken prompt through `SpokenPrompt` (key `kiko.hola`).
- Art colors are `--cc-kiko-*` tokens in `_tokens.scss`; only the body color is an input.
- `/dev/kiko` is registered only in dev builds (`ngDevMode`), so production drops it.

## Out of scope
- Screen layouts that place Kiko (their own tasks).
- Kiko voice effects (R1-11).

## Acceptance checks
- [ ] A dev page `/dev/kiko` shows the same five variants as the `KikoHoja` board (red on a perch, blue, green, purple, still) and matches them side by side.
- [ ] A tap triggers the hop, flaps and bubble; repeated taps don't stack or break the animation.
- [ ] With reduced motion on (OS setting or DevTools emulation), nothing moves except the bubble.
- [ ] No network requests; the component works offline.

## Tests
- `play()` shows the bubble, then hides it after 1.8 s (fake timers).
- Reduced motion disables idle animation and the hop.
- `interactive: false` renders no button.
- Belly tint calculation for a few colors.
