import assert from 'node:assert/strict';
import test from 'node:test';
import { audioProblem, splitText } from '../audio.js';

test('splits sentences and long words without losing text', () => {
  assert.deepEqual(splitText('Hello there. This is a test.', 12), ['Hello there.', 'This is a', 'test.']);
  assert.deepEqual(splitText(''), []);
  assert.deepEqual(splitText('abcdefgh', 3), ['abc', 'def', 'gh']);
  const text = 'Hello! One very long sentence with numbers 123 and a newline.\nLast sentence?';
  const chunks = splitText(text, 15);
  assert.ok(chunks.every((chunk) => chunk.length <= 15));
  assert.equal(chunks.join('').replace(/\s/g, ''), text.replace(/\s/g, ''));
  assert.throws(() => splitText('hello', 0), /positive integer/);
});

test('waveform guard rejects invalid audio instead of playing garbage', () => {
  assert.equal(audioProblem(Float32Array.of(0.1, -0.5)), null);
  assert.equal(audioProblem(Float32Array.of(NaN)), 'non-finite samples');
  assert.equal(audioProblem(Float32Array.of(Infinity)), 'non-finite samples');
  assert.equal(audioProblem(Float32Array.of(0, 0)), 'silent waveform');
  assert.equal(audioProblem(new Float32Array()), 'empty waveform');
  assert.match(audioProblem(Float32Array.of(9.7)), /peak amplitude/);
});
