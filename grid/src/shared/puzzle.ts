export const COLS = 6;
export const ROWS = 11;
export const TILE_COUNT = COLS * ROWS;
const NUM_BLOCKS = 5;

export type Puzzle = {
  start: number;
  end: number;
  blocks: number[];
};

/** Small deterministic PRNG (mulberry32) so a puzzle number always yields the same board. */
const createRng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const isAdjacent = (a: number, b: number): boolean => {
  const sameRow = Math.floor(a / COLS) === Math.floor(b / COLS);
  return Math.abs(a - b) === COLS || (sameRow && Math.abs(a - b) === 1);
};

export const neighbors = (index: number): number[] =>
  [index - COLS, index + COLS, index - 1, index + 1].filter(
    (n) => n >= 0 && n < TILE_COUNT && isAdjacent(index, n)
  );

const isReachable = ({ start, end, blocks }: Puzzle): boolean => {
  const blocked = new Set(blocks);
  const seen = new Set([start]);
  const queue = [start];
  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current === end) return true;
    for (const n of neighbors(current)) {
      if (!seen.has(n) && !blocked.has(n)) {
        seen.add(n);
        queue.push(n);
      }
    }
  }
  return false;
};

/**
 * Start is in the top two rows, end in the bottom two, plus a handful of
 * distinct blocks. Rerolls (deterministically) until the end is reachable.
 */
export const generatePuzzle = (puzzleNumber: number): Puzzle => {
  const rng = createRng(puzzleNumber * 2654435761);
  const randInt = (max: number) => Math.floor(rng() * max);

  for (;;) {
    const start = 2 + randInt(12);
    const end = TILE_COUNT - (2 + randInt(12));
    const blocks = new Set<number>();
    while (blocks.size < NUM_BLOCKS) {
      const b = randInt(TILE_COUNT);
      if (b !== start && b !== end) blocks.add(b);
    }
    const puzzle = { start, end, blocks: [...blocks].sort((x, y) => x - y) };
    if (isReachable(puzzle)) return puzzle;
  }
};

/** Whether `index` can be appended to the current path. */
export const canExtend = (
  puzzle: Puzzle,
  path: readonly number[],
  index: number
): boolean => {
  const last = path[path.length - 1];
  if (last === undefined || last === puzzle.end) return false;
  if (index < 0 || index >= TILE_COUNT) return false;
  if (puzzle.blocks.includes(index) || path.includes(index)) return false;
  return isAdjacent(last, index);
};

export const isComplete = (puzzle: Puzzle, path: readonly number[]): boolean =>
  path[path.length - 1] === puzzle.end;

/** A complete, legal path from start to end. Score is its length. */
export const isValidSolution = (
  puzzle: Puzzle,
  path: readonly number[]
): boolean => {
  if (path[0] !== puzzle.start || !isComplete(puzzle, path)) return false;
  for (let i = 1; i < path.length; i++) {
    const tile = path[i];
    if (tile === undefined || !canExtend(puzzle, path.slice(0, i), tile)) {
      return false;
    }
  }
  return true;
};
