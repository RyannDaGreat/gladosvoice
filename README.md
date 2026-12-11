# GLaDOS Voice

**[Open GLaDOS Voice](https://ryanndagreat.github.io/gladosvoice/)** · [Source code](https://github.com/RyannDaGreat/gladosvoice)

Type text. Press **Speak**. Hear GLaDOS in your browser. Browser app by Ryan Burgert.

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

## Credits and reuse

- **[WebKokoro](https://github.com/RyannDaGreat/webkokoro), by Ryan Burgert:** the simple panel layout, controls, progress display, waveform validation, and WAV playback/download pattern. These are adapted copies, not runtime dependencies on another project.
- **[gladosvoicegen](https://github.com/EtiennePerot/gladosvoicegen), by Étienne Perot:** the original project reference. It automates Melodyne on Windows XP using Python 2; it contains no browser speech model. This app replaces that pipeline; it is not a port of its sound processing or a model trained by this project.
- **[Piper GLaDOS model distributed by Stoned-Code](https://huggingface.co/Stoned-Code/piper-en_US-glados-medium):** the downloaded voice, pinned to revision `5a76edfff8692cc30e2dfbe55fd781ca7baf85e1`. The source model card does not name its original trainer; Stoned-Code is credited here as the distributor.
- **[Piper](https://github.com/rhasspy/piper), by Michael Hansen and contributors, and [eSpeak NG](https://github.com/espeak-ng/espeak-ng) contributors:** the speech synthesis and phonemization projects behind this voice.
- **[Piper WASM](https://github.com/diffusion-studio/piper-wasm), by Konstantin Paulus / Diffusion Studio:** browser phonemization assets, built using [wide.video's piper-wasm](https://github.com/wide-video/piper-wasm) work.
- **[piper-tts-web](https://github.com/Mintplex-Labs/piper-tts-web), by Mintplex Labs:** browser integration reference.
- **[ONNX Runtime Web](https://github.com/microsoft/onnxruntime), by Microsoft and contributors:** CPU inference in a Web Worker. The worker keeps the loaded model and phonemizer for repeat requests.
- **[wavefile](https://github.com/rochars/wavefile), by Rafael da Silva Rocha:** WAV encoding.
- **[Vite](https://github.com/vitejs/vite) contributors:** development server and static build tooling.

GLaDOS and Portal are Valve creations. The original character voice is performed by Ellen McLain. This is an unofficial fan project, not affiliated with or endorsed by Valve or the original performer.

## Limits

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
- Both local GitHub Pages-style hosting and the live `/gladosvoice/` site: single-thread speech, Stop, repeat, WAV output, and expanded credits on a narrow viewport passed. First generated audio took **0.12–0.16 seconds** after loading on the tested Mac. The live site's first uncached load took **18.6 seconds**, including the asset download; network speed affects this.
- First audio after a warm load with local multithreaded inference: **0.04–0.07 seconds**. A **9.2-second** passage generated in **0.53–0.65 seconds**. These are local measurements, not promises for other devices.
- Local Whisper large-v3-turbo recovered the full default passage correctly, apart from punctuation/capitalization. This checks intelligibility, not subjective voice likeness.
- npm audit: no reported vulnerabilities at verification time.

Safari, Firefox, and real phones have not been tested. The mobile check used Chrome's viewport. A cold browser still needs to read the model and initialize the runtime.

## Files and hosting

`index.html`, `app.css`, and `app.js` are the UI. `audio.js` contains tested text splitting and waveform checks. `public/voice-worker.js` runs inference. `setup.sh` recreates downloaded assets. No paths depend on this dump's name or location.

`dist/` is the complete static build. Relative asset URLs support both a site root and a subpath such as `/gladosvoice/`. Use HTTPS or localhost. Serve these headers for multithreaded inference (the included Vite servers already do):

```text
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

Without cross-origin isolation, the engine explicitly uses one CPU thread. The status line reports the thread count. GitHub Pages uses this single-thread mode because it does not serve these custom headers. No backend, API key, external CDN, or remote speech service is needed at runtime.

### GitHub Pages deployment

`.github/workflows/pages.yml` installs the pinned packages, downloads and verifies the voice assets, runs the unit tests, builds the site, and deploys `dist/` on each push to `main`. The model and runtime are fetched at build time, not stored in Git. In repository **Settings → Pages**, use **GitHub Actions** as the source.

The published site serves its own model and runtime files. The first visit must download these assets; browser cache can speed up later visits. Text and generated audio are not sent to a speech server.
