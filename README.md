# GLaDOS Voice

Type text. Press **Speak**. Hear GLaDOS in your browser.

The model loads and warms up when the page opens. Speech plays one sentence at a time, while the next sentence generates. **Stop** cancels playback. The finished passage has replay controls and a **Download WAV** link. Use **⌘ / Ctrl + Enter** to speak.

## Start

Use Node.js 22 or newer, npm, curl, and shasum:

```sh
bash setup.sh
npm run build
npm start
```

Open **http://127.0.0.1:46329**. For development, use `npm run dev` instead of the last two commands. Do not run both servers on the same port.

Setup downloads the 63.5 MB voice model, checks its SHA-256 hash, and copies the installed speech runtime into `public/runtime/`. All assets are then local. Your text and generated speech stay in the browser. The server only serves files; it does not run speech inference.

A click on **Speak** is required to unlock browser audio. The page does not talk without your click. The first load takes a few seconds on the tested Mac. Keep the tab open for quick repeat speech.

## What was reused

- **WebKokoro:** the simple panel layout, controls, progress display, waveform validation, and WAV playback/download pattern. These are adapted copies, not runtime dependencies on that dump.
- **[EtiennePerot/gladosvoicegen](https://github.com/EtiennePerot/gladosvoicegen):** the original request's reference. It automates Melodyne on Windows XP using Python 2; it contains no browser speech model. This app replaces that pipeline rather than claiming to port its sound processing exactly.
- **[Stoned-Code/piper-en_US-glados-medium](https://huggingface.co/Stoned-Code/piper-en_US-glados-medium):** the GLaDOS voice, pinned to revision `5a76edfff8692cc30e2dfbe55fd781ca7baf85e1`.
- **Piper WASM + ONNX Runtime Web:** phonemization and CPU inference in a Web Worker. The worker keeps the loaded model and phonemizer for repeat requests.
- **wavefile:** WAV encoding. No hand-written WAV format code.

This is one English voice, not a chatbot. Text is limited to 5,000 characters. Long sentences are split into pieces of at most 180 characters to reduce delay. Stop silences audio immediately; the current inference must finish before another request can start. Errors appear on the page; there is no substitute voice or cloud fallback.

## Checks

```sh
npm test
npm run build
npm audit
```

Checked in headless Chrome on this Apple Silicon Mac, for both development and production builds:

- Automatic load and warm-up; repeated generation; sentence playback; valid WAV output.
- Stop during generation and playback; replay; speed 0.7× and 1.4×; keyboard shortcut.
- Empty input rejection and a visible error when the model request fails.
- Desktop and 390-pixel mobile layouts, without horizontal overflow.
- First audio after a warm load: **0.04–0.07 seconds**. A **9.2-second** passage generated in **0.53–0.65 seconds**. These are local measurements, not promises for other devices.
- Local Whisper large-v3-turbo recovered the full default passage correctly, apart from punctuation/capitalization. This checks intelligibility, not subjective voice likeness.
- npm audit: no reported vulnerabilities at verification time.

Safari, Firefox, and real phones have not been tested. The mobile check used Chrome's viewport. A cold browser still needs to read the model and initialize the runtime.

## Files and hosting

`index.html`, `app.css`, and `app.js` are the UI. `audio.js` contains tested text splitting and waveform checks. `public/voice-worker.js` runs inference. `setup.sh` recreates downloaded assets. No paths depend on this dump's name or location.

`dist/` is the complete static build. Host it at the site root over HTTPS or localhost. Serve these headers for multithreaded inference (the included Vite servers already do):

```text
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

Without cross-origin isolation, the engine explicitly uses one CPU thread. The status line reports the thread count. No backend, API key, external CDN, or remote speech service is needed at runtime.
