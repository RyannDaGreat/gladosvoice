/* Speech runs off the UI thread. Dependencies are copied locally by setup.sh. */
importScripts('./runtime/ort.wasm.min.js', './runtime/piper_phonemize.js');

let session;
let config;
let phonemizer;
let phonemeIds;
const MAX_THREADS = 4;
ort.env.wasm.wasmPaths = new URL('./runtime/', self.location.href).href;
ort.env.wasm.numThreads = self.crossOriginIsolated
  ? Math.min(MAX_THREADS, navigator.hardwareConcurrency || 1) : 1;

/** Command. Loads local model bytes; sends progress to the page. Returns Uint8Array. */
async function loadModel() {
  const response = await fetch('./models/glados.onnx');
  if (!response.ok) throw new Error(`Model: HTTP ${response.status}. Run bash setup.sh.`);
  const total = Number(response.headers.get('Content-Length'));
  const chunks = [];
  let loaded = 0;
  const reader = response.body.getReader();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.length;
    postMessage({ type: 'progress', loaded, total });
  }
  const bytes = new Uint8Array(loaded);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  return bytes;
}

/** Command. Loads the GLaDOS model and eSpeak; retains both for later requests. */
async function load() {
  const response = await fetch('./models/glados.onnx.json');
  if (!response.ok) throw new Error(`Model config: HTTP ${response.status}. Run bash setup.sh.`);
  config = await response.json();
  phonemizer = await createPiperPhonemize({
    noInitialRun: true,
    locateFile: (file) => new URL(`./runtime/${file}`, self.location.href).href,
    print: (line) => { phonemeIds.push(...JSON.parse(line).phoneme_ids); },
    printErr: (message) => { throw new Error(`Phonemizer: ${message}`); },
  });
  session = await ort.InferenceSession.create(await loadModel(), { executionProviders: ['wasm'] });
  postMessage({ type: 'ready', sampleRate: config.audio.sample_rate, threads: ort.env.wasm.numThreads });
}

/**
 * Command. Runs phonemization and inference, then transfers mono PCM [T] to the page.
 *
 * @param {{text: string, speed: number}} request - One short piece of English text.
 * @returns {Promise<void>} Emits a Float32Array, e.g. [22050] for one second at 22050 Hz.
 */
async function generate({ text, speed }) {
  phonemeIds = [];
  phonemizer.callMain(['-l', config.espeak.voice, '--input', JSON.stringify([{ text }]), '--espeak_data', '/espeak-ng-data']);
  if (!phonemeIds.length) throw new Error('No speech sounds found in this text.');
  const { noise_scale, length_scale, noise_w } = config.inference;
  const result = await session.run({
    input: new ort.Tensor('int64', BigInt64Array.from(phonemeIds, BigInt), [1, phonemeIds.length]),
    input_lengths: new ort.Tensor('int64', BigInt64Array.of(BigInt(phonemeIds.length)), [1]),
    scales: new ort.Tensor('float32', Float32Array.of(noise_scale, length_scale / speed, noise_w), [3]),
  });
  const samples = new Float32Array(result.output.data);
  for (const tensor of Object.values(result)) tensor.dispose();
  postMessage({ type: 'audio', samples }, [samples.buffer]);
}

/** Command. Handles one page request; reports every failure to the page and console. */
self.onmessage = async ({ data }) => {
  try {
    if (data.type === 'load') await load();
    else if (data.type === 'generate') await generate(data);
    else throw new Error(`Unknown worker request: ${data.type}`);
  } catch (error) {
    console.error(error);
    postMessage({ type: 'error', message: error.message || String(error) });
  }
};
