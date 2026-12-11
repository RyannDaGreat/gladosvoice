# TODO

## Publish gladosvoice

- [x] Find the GitHub account and the personal website's 404 link source: `RyannDaGreat/ryanndagreat.github.io`, `master`, the `projects` array in `404.html`. Append new entries at its end.
- [x] Add attribution and GitHub Pages support; test the hosted path without custom headers. Single-thread Chrome speech and UI checks passed at `/gladosvoice/`; first generated audio 0.12–0.16 seconds after warm-up. A first test server lost its output pipe; keeping server and test in one command fixed the test setup.
- [x] Create and push `RyannDaGreat/gladosvoice`; enable and verify GitHub Pages. Deployment run `48704439172` passed. Live Chrome tests passed at `https://ryanndagreat.github.io/gladosvoice/`: cold load 18.6 seconds; first generated audio 0.12–0.16 seconds after loading. Opened the public page in the user's browser.
- [x] Add the live app to the personal website's 404 links and verify the deployed link. Website commit `bf672c65f0d4917fdf5efb0b417bb363d8e726ec`; deployment run `48704603879` passed. Browser confirmed all 26 cards, one GLaDOS entry at the end, and a working link to the app. Corrected the test's expected tab title to the existing `GLaDOS · Voice chamber`; no app title change was needed.

- [x] Inspect WebKokoro (the likely WebCocoRow reference) and gladosvoicegen.
- [x] Copy useful browser patterns into a self-contained GLaDOS app.
- [x] Test speech generation, playback, errors, and the browser UI. Chrome development/production tests passed; local Whisper recovered the full default passage; npm audit reports no vulnerabilities.
- [x] Start the app, open it in the user's browser, and send a completion notification. Production server: http://127.0.0.1:46329. Opened with macOS `open`; spoken alert and ntfy sent.
