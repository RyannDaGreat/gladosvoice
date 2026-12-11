# TODO

## Publish gladosvoice

- [x] Find the GitHub account and the personal website's 404 link source: `RyannDaGreat/ryanndagreat.github.io`, `master`, the `projects` array in `404.html`. Append new entries at its end.
- [x] Add attribution and GitHub Pages support; test the hosted path without custom headers. Single-thread Chrome speech and UI checks passed at `/gladosvoice/`; first generated audio 0.12–0.16 seconds after warm-up. A first test server lost its output pipe; keeping server and test in one command fixed the test setup.
- [ ] Create and push `RyannDaGreat/gladosvoice`; enable and verify GitHub Pages.
- [ ] Add the live app to the personal website's 404 links and verify the deployed link.

- [x] Inspect WebKokoro (the likely WebCocoRow reference) and gladosvoicegen.
- [x] Copy useful browser patterns into a self-contained GLaDOS app.
- [x] Test speech generation, playback, errors, and the browser UI. Chrome development/production tests passed; local Whisper recovered the full default passage; npm audit reports no vulnerabilities.
- [x] Start the app, open it in the user's browser, and send a completion notification. Production server: http://127.0.0.1:46329. Opened with macOS `open`; spoken alert and ntfy sent.
