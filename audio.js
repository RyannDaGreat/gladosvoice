// The waveform guard is adapted from WebKokoro's app.js.

/**
 * Pure function. Splits text at sentence/word boundaries to start speech sooner.
 * @param {string} text - Text to speak.
 * @param {number} maxChars - Maximum characters per inference call.
 * @returns {string[]} Ordered pieces; only whitespace may be removed.
 * @example splitText('Hello there. This is a test.', 12) // ['Hello there.', 'This is a', 'test.']
 */
export function splitText(text, maxChars = 180) {
  if (!Number.isInteger(maxChars) || maxChars < 1) throw new Error('maxChars must be a positive integer.');
  const pieces = [];
  for (const { segment } of new Intl.Segmenter('en', { granularity: 'sentence' }).segment(text)) {
    let rest = segment.trim();
    while (rest.length > maxChars) {
      const space = rest.lastIndexOf(' ', maxChars);
      const end = space > 0 ? space : maxChars;
      pieces.push(rest.slice(0, end).trim());
      rest = rest.slice(end).trim();
    }
    if (rest) pieces.push(rest);
  }
  return pieces;
}

/**
 * Pure function. Rejects non-finite, silent, empty, or excessive mono PCM [T].
 * @param {Float32Array} samples - Mono floats, e.g. [22050] for one second.
 * @param {number} maxPeak - Largest allowed absolute amplitude.
 * @returns {string|null} Error description, or null for usable PCM.
 * @example audioProblem(new Float32Array([0.1, -0.5]), 2) // null
 * @example audioProblem(new Float32Array([NaN]), 2) // 'non-finite samples'
 */
export function audioProblem(samples, maxPeak = 2) {
  if (!samples.length) return 'empty waveform';
  let peak = 0;
  for (const sample of samples) {
    if (!Number.isFinite(sample)) return 'non-finite samples';
    peak = Math.max(peak, Math.abs(sample));
  }
  if (peak === 0) return 'silent waveform';
  return peak > maxPeak ? `peak amplitude ${peak.toFixed(1)} > ${maxPeak}` : null;
}
