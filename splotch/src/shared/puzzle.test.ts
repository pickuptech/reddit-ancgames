import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ALLOWED_GUESSES,
  INGREDIENT_COUNT,
  TILE_COUNT,
  chosenTiles,
  evaluateGuesses,
  foundTiles,
  generatePuzzle,
  hexToRgb,
  isValidGuess,
  mix,
  rgbToHex,
} from './puzzle.ts';

const HEX = /^#[0-9A-F]{6}$/;

void test('hex conversion round-trips', () => {
  for (const hex of ['#000000', '#FFFFFF', '#2C444D', '#F1F9FA']) {
    assert.equal(rgbToHex(hexToRgb(hex)), hex);
  }
});

void test('puzzles are deterministic and well formed', () => {
  for (let n = 1; n <= 500; n++) {
    const p = generatePuzzle(n);
    assert.deepEqual(p, generatePuzzle(n));
    assert.match(p.color, HEX);
    assert.equal(p.tiles.length, TILE_COUNT);
    for (const tile of p.tiles) assert.match(tile, HEX);
    assert.equal(p.answer.length, INGREDIENT_COUNT);
    assert.ok(isValidGuess(p.answer));
  }
});

void test('ingredients average exactly to the target color', () => {
  for (let n = 1; n <= 500; n++) {
    const p = generatePuzzle(n);
    const ingredients = p.answer.map((i) => p.tiles[i] ?? '');
    assert.equal(mix(ingredients), p.color);
  }
});

void test('different puzzle numbers give different boards', () => {
  const colors = new Set(
    Array.from({ length: 30 }, (_, i) => generatePuzzle(i + 1).color)
  );
  assert.ok(colors.size > 25);
});

void test('isValidGuess', () => {
  assert.equal(isValidGuess([0, 1, 2]), true);
  assert.equal(isValidGuess([0, 1]), false); // too few
  assert.equal(isValidGuess([0, 1, 2, 3]), false); // too many
  assert.equal(isValidGuess([0, 0, 1]), false); // duplicate
  assert.equal(isValidGuess([0, 1, TILE_COUNT]), false); // out of range
  assert.equal(isValidGuess([0, 1, 1.5]), false); // not an index
  assert.equal(isValidGuess('0,1,2'), false);
});

const answer = [1, 5, 9];

void test('evaluateGuesses keeps playing until solved or out of guesses', () => {
  const none = evaluateGuesses(answer, []);
  assert.equal(none.status, 'playing');
  assert.equal(none.answer, null);

  const partial = evaluateGuesses(answer, [[0, 1, 2]]);
  assert.equal(partial.status, 'playing');
  assert.deepEqual(partial.guesses[0]?.correct, [1]);
  assert.equal(partial.answer, null);
});

void test('evaluateGuesses detects a win and reveals the answer', () => {
  const won = evaluateGuesses(answer, [
    [0, 1, 2],
    [1, 5, 9],
  ]);
  assert.equal(won.status, 'won');
  assert.deepEqual(won.answer, answer);
  assert.deepEqual(
    foundTiles(won).sort((a, b) => a - b),
    answer
  );
  assert.deepEqual(
    chosenTiles(won).sort((a, b) => a - b),
    [0, 1, 2, 5, 9]
  );
});

void test('evaluateGuesses detects a loss', () => {
  const guesses = Array.from({ length: ALLOWED_GUESSES }, () => [0, 2, 3]);
  const lost = evaluateGuesses(answer, guesses);
  assert.equal(lost.status, 'lost');
  assert.deepEqual(lost.answer, answer);
  assert.deepEqual(foundTiles(lost), []);
});
