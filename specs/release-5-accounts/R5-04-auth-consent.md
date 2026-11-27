# R5-04: Parent auth and consent
**Release:** 5 · **Depends on:** R5-01, R5-03 · **MVP plan ref:** Users and modes, Privacy
**Design:** [04-design.md](../04-design.md) · canvas boards `CuentaEntrar`, `CuentaRegistro`, `CuentaAjustes`

## Goal
Parents sign up with verifiable parental consent recorded with the policy version, log in, and up to 2 parents share one family.

## Scope
- Implement the approach chosen in R5-01 ADR 2.
- Sign-up: email, then consent screen (policy version, plain-language summary, explicit checkbox; verifiable parental consent method chosen with the lawyer's input), then verify email. Creates `family` (`consentVersion`, `consentAt`) and `parent`.
- Invite the second parent by email: a single-use, expiring (48 h) token stored as a hash.
- Session: httpOnly, `Secure`, `SameSite=Lax` cookie; server-side session store in Mongo with expiry; rotate the session id on login; logout revokes it.
- Login rate limit and lockout with backoff; generic error messages ("Email o contraseña incorrectos").
- PIN for child mode: optionally synced as an argon2id hash so it works on both devices; the plain PIN never leaves the device.
- The Angular app: login, sign-up, consent, invite screens; an `HttpInterceptor` or Apollo link sends credentials and the CSRF header.

## Acceptance checks
- [ ] Sign up → verify → log in on two devices as two parents of the same family.
- [ ] Consent record stores the policy version; a new policy version asks for consent again.
- [ ] 10 wrong passwords trigger rate limiting.
- [ ] Session cookie has `HttpOnly`, `Secure`, `SameSite`.

## Tests
- Auth e2e: sign-up, verify, login, logout, expired invite, reused invite, lockout.
- PIN lockout (required by the MVP testing plan).
