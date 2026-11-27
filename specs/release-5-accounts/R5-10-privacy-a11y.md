# R5-10: Privacy policy, consent screen, accessibility
**Release:** 5 · **Depends on:** R5-04 · **MVP plan ref:** Privacy, safety and compliance; Accessibility
**Design:** [04-design.md](../04-design.md) · canvas boards `CuentaRegistro`; accessibility pass covers every board

## Goal
The app is ready for other families from a privacy and accessibility point of view.

## Scope
- Privacy policy in Spanish (and English if needed) covering COPPA, and GDPR and the UK Children's Code if opened outside the US: what is collected, why, where stored, retention, deletion, contact. Versioned; the version ties to consent records.
- **A lawyer reviews the consent flow and policy before any other family joins.**
- No ads, third-party analytics or tracking scripts anywhere in child mode. Parent-mode analytics only with a self-hosted, privacy-first tool or one with a data processing agreement; weekly-use events (for pilot measures) collected without child data.
- Accessibility: WCAG 2.2 AA audit of parent mode (axe in CI plus a manual screen-reader pass); child mode: audio for every prompt, touch targets ≥ 48 px (≥ 88 px per the design), no flashing, reduced motion respected (Kiko stays still).
- Safety text in the app and listing: "CalmCrew apoya a las familias; no diagnostica ni trata el TDAH." No medication features.

## Acceptance checks
- [ ] axe reports zero serious or critical issues on every parent route.
- [ ] Lawyer sign-off recorded (date, policy version).
- [ ] Network audit in child mode: only requests to your own API and assets.
