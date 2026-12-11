import { WaveFile } from 'wavefile';
import { audioProblem, splitText } from './audio.js';

/** Query. Returns a page element. @param {string} id @returns {HTMLElement} */
const $ = (id) => document.getElementById(id);
const worker = new Worker('./voice-worker.js');
const sources = new Set();
const PLAYBACK_LEAD_SECONDS = 0.03;
const MAX_TEXT_LENGTH = 5000;
let context;
let sampleRate;
let nextStart = 0;
let pending = false;
let warming = true;
let job = null;
let audioURL;

/** Command. Stops scheduled speech and replay audio, without changing the worker. */
function stopPlayback() {
  for (const source of sources) source.stop();
  sources.clear();
  $('audio').pause();
  nextStart = 0;
  $('stop').disabled = true;
}

/** Command. Stops the current passage; discards any in-flight inference result. */
function stop() {
  job = null;
  stopPlayback();
  $('status').textContent = pending ? 'Stopping after the current inference…' : 'Stopped. Ready for another test.';
  $('badge').textContent = 'READY';
  $('speak').disabled = pending;
}

/** Command. Shows a fatal engine/playback error and stops audio. @param {Error} error */
function fail(error) {
  console.error(error);
  job = null;
  stopPlayback();
  document.body.dataset.error = 'true';
  $('badge').textContent = 'ERROR';
  $('status').textContent = `${error.message} Reload the page to restart the voice engine.`;
  $('speak').disabled = true;
  $('progress').hidden = true;
}

/**
 * Command. Schedules mono PCM [T] in Web Audio, e.g. [22050] at 22050 Hz.
 * @param {Float32Array} samples - Validated speech samples.
 */
function playChunk(samples) {
  const buffer = context.createBuffer(1, samples.length, sampleRate);
  buffer.copyToChannel(samples, 0);
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(context.destination);
  sources.add(source);
  source.onended = () => {
    sources.delete(source);
    source.disconnect();
    if (!sources.size && !pending && $('audio').paused) {
      $('stop').disabled = true;
      $('badge').textContent = 'READY';
    }
  };
  nextStart = Math.max(nextStart, context.currentTime + PLAYBACK_LEAD_SECONDS);
  source.start(nextStart);
  nextStart += buffer.duration;
  $('stop').disabled = false;
}

/** Command. Sends the next piece in the active job to the worker. */
function generateNext() {
  pending = true;
  worker.postMessage({ type: 'generate', text: job.pieces[job.index], speed: job.speed });
  $('status').textContent = `Speaking · sentence ${job.index + 1} of ${job.pieces.length}`;
}

/** Command. Builds a downloadable WAV from all completed mono PCM pieces [T]. */
function finish() {
  const length = job.chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const samples = new Float32Array(length);
  let offset = 0;
  for (const chunk of job.chunks) {
    samples.set(chunk, offset);
    offset += chunk.length;
  }
  const wav = new WaveFile();
  wav.fromScratch(1, sampleRate, '32f', samples);
  if (audioURL) URL.revokeObjectURL(audioURL);
  audioURL = URL.createObjectURL(new Blob([wav.toBuffer()], { type: 'audio/wav' }));
  $('audio').src = audioURL;
  $('download').href = audioURL;
  $('result').hidden = false;
  const elapsed = (performance.now() - job.started) / 1000;
  $('status').textContent = 'Speech generated. Replay it below or type another test.';
  $('metrics').textContent = `First audio in ${job.firstAudio.toFixed(2)} s · ${(length / sampleRate).toFixed(1)} s of speech generated in ${elapsed.toFixed(2)} s`;
  job = null;
  $('speak').disabled = false;
}

/** Command. Validates text, unlocks audio on the user's click, and starts a passage. */
async function speak() {
  if ($('speak').disabled) return;
  const text = $('text').value.trim();
  if (!text || text.length > MAX_TEXT_LENGTH || !/[\p{L}\p{N}]/u.test(text)) {
    $('status').textContent = 'Enter 1–5,000 characters, including a letter or number.';
    $('text').focus();
    return;
  }
  $('speak').disabled = true;
  stopPlayback();
  $('result').hidden = true;
  try {
    context ??= new AudioContext();
    await context.resume();
    job = { pieces: splitText(text), index: 0, chunks: [], speed: Number($('speed').value), started: performance.now() };
    $('badge').textContent = 'SPEAKING';
    $('stop').disabled = false;
    generateNext();
  } catch (error) { fail(error); }
}

/** Command. Applies engine progress, warm-up, and speech results to the page. */
worker.onmessage = ({ data }) => {
  try {
    if (data.type === 'error') throw new Error(data.message);
    if (data.type === 'progress') {
      if (data.total > 0) { $('progress').max = data.total; $('progress').value = data.loaded; }
      $('status').textContent = `Loading GLaDOS · ${(data.loaded / 1e6).toFixed(1)} MB`;
    } else if (data.type === 'ready') {
      sampleRate = data.sampleRate;
      $('status').textContent = 'Warming up the voice…';
      $('metrics').textContent = `${sampleRate.toLocaleString()} Hz · ${data.threads} CPU thread${data.threads === 1 ? '' : 's'} · All speech stays in this tab`;
      pending = true;
      worker.postMessage({ type: 'generate', text: 'Hello.', speed: 1 });
    } else if (data.type === 'audio') {
      pending = false;
      const problem = audioProblem(data.samples);
      if (problem) throw new Error(`Unusable voice output: ${problem}.`);
      if (warming) {
        warming = false;
        $('progress').hidden = true;
        $('speak').textContent = 'Speak';
        $('speak').disabled = false;
        $('badge').textContent = 'READY';
        $('status').textContent = 'Ready. Press Speak to begin the test.';
      } else if (!job) {
        $('speak').disabled = false;
        $('status').textContent = 'Stopped. Ready for another test.';
      } else {
        job.firstAudio ??= (performance.now() - job.started) / 1000;
        job.chunks.push(data.samples);
        playChunk(data.samples);
        job.index++;
        if (job.index < job.pieces.length) generateNext();
        else finish();
      }
    }
  } catch (error) { fail(error); }
};
worker.onerror = (event) => fail(new Error(event.message));
$('speak').onclick = speak;
$('stop').onclick = stop;
$('speed').oninput = () => { $('speedOut').value = `${Number($('speed').value).toFixed(1)}×`; };
$('text').onkeydown = (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') { event.preventDefault(); speak(); }
};
for (const button of document.querySelectorAll('[data-text]')) {
  button.onclick = () => { $('text').value = button.dataset.text; $('text').focus(); };
}
// Manual replay must not overlap the still-playing streamed version.
$('audio').onplay = () => {
  for (const source of sources) source.stop();
  sources.clear();
  $('stop').disabled = false;
};
$('audio').onended = () => { $('stop').disabled = true; };
worker.postMessage({ type: 'load' });
