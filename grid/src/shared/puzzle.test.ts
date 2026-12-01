import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  COLS,
  TILE_COUNT,
  canExtend,
  generatePuzzle,
  isAdjacent,
  isValidSolution,
  neighbors,
} from './puzzle.ts';

void test('adjacency does not wrap across rows', () => {
  assert.equal(isAdjacent(5, 6), false); // end of row 0 -> start of row 1
  assert.equal(isAdjacent(6, 5), false);
  assert.equal(isAdjacent(0, 1), true);
  assert.equal(isAdjacent(0, COLS), true);
  assert.equal(isAdjacent(0, COLS + 1), false);
});

void test('corner tiles have two neighbors', () => {
  assert.deepEqual(neighbors(0).sort(), [1, COLS]);
  assert.equal(neighbors(TILE_COUNT - 1).length, 2);
});

void test('puzzles are deterministic and well formed', () => {
  for (let n = 1; n <= 500; n++) {
    const p = generatePuzzle(n);
    assert.deepEqual(p, generatePuzzle(n));
    assert.equal(new Set(p.blocks).size, p.blocks.length);
    assert.ok(!p.blocks.includes(p.start) && !p.blocks.includes(p.end));
    assert.ok(p.start >= 2 && p.start < 14);
    assert.ok(p.end > TILE_COUNT - 14 && p.end <= TILE_COUNT - 2);
  }
});

void test('different puzzle numbers give different boards', () => {
  const boards = new Set(
    Array.from({ length: 30 }, (_, i) => JSON.stringify(generatePuzzle(i + 1)))
  );
  assert.ok(boards.size > 25);
});

const puzzle = { start: 0, end: 2 * COLS, blocks: [1] };

void test('canExtend rejects blocks, revisits, and non-adjacent tiles', () => {
  assert.equal(canExtend(puzzle, [0], COLS), true);
  assert.equal(canExtend(puzzle, [0], 1), false); // block
  assert.equal(canExtend(puzzle, [0, COLS], 0), false); // revisit
  assert.equal(canExtend(puzzle, [0], 2), false); // not adjacent
  assert.equal(canExtend(puzzle, [0, COLS, 2 * COLS], 2 * COLS + 1), false); // finished
});

void test('isValidSolution', () => {
  assert.equal(isValidSolution(puzzle, [0, COLS, 2 * COLS]), true);
  assert.equal(
    isValidSolution(puzzle, [0, COLS, COLS + 1, 2 * COLS + 1, 2 * COLS]),
    true
  );
  assert.equal(isValidSolution(puzzle, [0, COLS]), false); // incomplete
  assert.equal(isValidSolution(puzzle, [COLS, 2 * COLS]), false); // wrong start
  assert.equal(isValidSolution(puzzle, [0, 2 * COLS]), false); // jump
});
