import assert from 'node:assert/strict';
import test from 'node:test';
import { parseResponse } from './response-contract.ts';

const chat = { spanish: 'Hola', pronunciation: 'OH-lah', english: 'Hello', correction: null };
const card = { word: 'agua', pronunciation: 'AH-gwah', meaning: 'water' };
const translation = { translation: 'water', pronunciation: 'WAH-ter', breakdown: [
  { word: 'agua', meaning: 'water', note: '' }
] };

const cases = [
  ['chat', 'ordinary reply', chat, true],
  ['chat', 'complete correction', { ...chat, correction: { original: 'soi', corrected: 'soy', explanation: 'Use y.' } }, true],
  ['chat', 'partial correction', { ...chat, correction: { corrected: 'soy' } }, false],
  ['chat', 'empty pronunciation', { ...chat, pronunciation: ' ' }, false],
  ['flashcards', 'requested length', [card], true],
  ['flashcards', 'too many cards', [card, card], false],
  ['flashcards', 'missing field', [{ word: 'agua' }], false],
  ['translate', 'empty note is allowed', translation, true],
  ['translate', 'wrong breakdown type', { ...translation, breakdown: 'agua' }, false],
  ['translate', 'missing note', { ...translation, breakdown: [{ word: 'agua', meaning: 'water' }] }, false],
];
for (const [route, description, payload, expected] of cases) {
  test(route + ' / ' + description, () => {
    const parse = () => parseResponse(route, JSON.stringify(payload), 1);
    if (expected) assert.deepEqual(parse(), payload);
    else assert.throws(parse, /Unexpected response format/);
  });
}
test('malformed model output', () => {
  assert.throws(() => parseResponse('chat', '{'), SyntaxError);
});
