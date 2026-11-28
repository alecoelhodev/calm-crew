# Audio check on your phone (R1-03)

> The `/audio-check` page was removed after the gate (ADR 0002). To re-run this test, restore it from commit `0e0482b`: `git checkout 0e0482b -- apps/web/src/app/dev apps/web/src/app/app.routes.ts`.

The test answers one question: **does music keep playing, track after track, with the phone locked and no signal?** Record the results in [ADR 0002](../adr/0002-ios-audio.md).

## 1. Put the page on your phone

The offline worker and "Add to Home Screen" only work over **HTTPS**, so the phone can't use `http://<your-laptop-ip>`. Build and serve the production app locally:

```sh
nvm use
npm run serve:dist        # builds, then serves http://127.0.0.1:8080
```

Then get an HTTPS address the phone can open. Pick one:

- **A. Tunnel (quickest):** in a second terminal, `ngrok http 8080`, and open the `https://…ngrok…` address on the phone. The page is public while the tunnel runs; it contains only test tones. If ngrok shows a warning page first, tap through it once **before** adding to the home screen.
- **B. Static host:** upload `apps/web/dist/web/browser` to any HTTPS static host. Any route must fall back to `index.html`.

## 2. Install and go offline

1. Open `<address>/audio-check` with signal.
2. Wait 30 seconds, then reload once. "Sin conexión listo" must say **sí**.
3. Tap **Pedir almacenamiento persistente**.
4. Add to Home Screen (iPhone: Share → Add to Home Screen; Android: menu → Install app).
5. Open it **from the home-screen icon**, go to `/audio-check` if needed.
6. Tap **Crear 4 pistas de prueba** (4 × 75 s tones, 5 min in total). If you can, also add 2–3 real MP3s with **Añadir mis MP3** to test real songs.
7. Turn on **airplane mode**. Close the app completely and reopen it from the icon. The page must load and still list the tracks.

## 3. The checks

Do each with airplane mode on, starting with **Reproducir todo**.

| # | Check | How |
| --- | --- | --- |
| 1 | Plays locked through track changes | Start, lock the screen right away, wait 5 minutes without touching the phone. Unlock: the log must show `Empieza 2/4`, `3/4`, `4/4` and `Fin de la lista`, with times while the screen was locked (`Pantalla oculta o bloqueada`). |
| 2 | Lock-screen controls | Lock the screen: the title ("Tono 1 · 96 BPM") shows; pause and play work. The log shows `Pantalla de bloqueo: pausa/play`. |
| 3 | Next from the lock screen | Tap "next" on the lock screen (if shown). |
| 4 | Switch apps | While playing, open another app for 1 minute, then come back. Music never stopped. |
| 5 | Headphones | Repeat check 1 with headphones (wired or Bluetooth). |
| 6 | Real MP3s | Repeat check 1 with your own MP3s. |

After the checks, tap **Copiar registro** and paste the result (it includes the browser's user agent) into ADR 0002.

## 4. Decide

- **All checks pass** on your phone: no native wrapper for now.
- **Check 1 fails on iPhone** (music stops when a track ends while locked): choose between wrapping the app with Capacitor for iOS (add a task to `specs/release-1-sos-kit/`) or accepting the limit for Release 1. Write the choice in ADR 0002.
