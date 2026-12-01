/** Number of color tiles on the board. */
export const TILE_COUNT = 16;
/** Number of tiles that average to the target color. */
export const INGREDIENT_COUNT = 3;
/** Guesses a player gets before the answer is revealed. */
export const ALLOWED_GUESSES = 5;

/** HSL ranges for the target color. */
const SATURATION = { min: 0.45, max: 0.75 };
const LIGHTNESS = { min: 0.4, max: 0.6 };
/** Max distance of the single filler tile from an ingredient, per channel. */
const NOISE = Math.ceil(0.8 * 255);
/** Extra groups of tiles that are generated like the ingredients. */
const DECOY_GROUPS = 4;

/** What the player sees: the target color and the board of tiles. */
export type Puzzle = {
  color: string;
  tiles: string[];
};

/** The puzzle plus its answer. Only the server keeps the answer until the game ends. */
export type Solution = Puzzle & {
  /** Tile indices of the ingredients, ascending. */
  answer: number[];
};

type Channel = 'r' | 'g' | 'b';
type RGB = Record<Channel, number>;
type Rng = () => number;

const CHANNELS: Channel[] = ['r', 'g', 'b'];

/** Small deterministic PRNG (mulberry32) so a puzzle number always yields the same board. */
const createRng = (seed: number): Rng => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const shuffle = <T>(rng: Rng, items: T[]): T[] => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const a = out[i];
    const b = out[j];
    if (a !== undefined && b !== undefined) {
      out[i] = b;
      out[j] = a;
    }
  }
  return out;
};

export const hexToRgb = (hex: string): RGB => {
  const n = Number.parseInt(hex.replace(/^#/, ''), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
};

export const rgbToHex = ({ r, g, b }: RGB): string =>
  `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`;

/**
 * A random value within `noise` of `num`, clamped to 0..255.
 * `dir` limits it to below (0) or above (1) `num`.
 */
const randomPart = (
  rng: Rng,
  num: number,
  noise: number,
  dir?: 0 | 1
): number => {
  const min = Math.max(num - noise, 0);
  const max = Math.min(num + noise, 255);
  const bottom = dir === 1 ? num : min;
  const top = dir === 0 ? num : max;
  return Math.floor(rng() * (top - bottom) + bottom);
};

/**
 * Splits `hex` into `count` colors whose average is exactly `hex`.
 * Colors alternate below and above the target, and the last one makes up the
 * difference, so every channel stays within 0..255.
 */
const divide = (rng: Rng, hex: string, count: number): string[] => {
  const target = hexToRgb(hex);
  const spread = (num: number) => Math.min(255 - num, num);
  const colors: RGB[] = [];

  for (let i = 0; i < count - 1; i++) {
    const dir = i % 2 === 0 ? 0 : 1;
    const color: RGB = { r: 0, g: 0, b: 0 };
    for (const c of CHANNELS) {
      color[c] = randomPart(rng, target[c], spread(target[c]), dir);
    }
    colors.push(color);
  }

  const last: RGB = { r: 0, g: 0, b: 0 };
  for (const c of CHANNELS) {
    const sum = colors.reduce((acc, color) => acc + color[c], 0);
    last[c] = target[c] * count - sum;
  }
  colors.push(last);

  return colors.map(rgbToHex);
};

/** Average of the given colors. */
export const mix = (hexColors: readonly string[]): string => {
  const total = { r: 0, g: 0, b: 0 };
  for (const hex of hexColors) {
    const rgb = hexToRgb(hex);
    for (const c of CHANNELS) total[c] += rgb[c];
  }
  const count = Math.max(hexColors.length, 1);
  return rgbToHex({
    r: Math.round(total.r / count),
    g: Math.round(total.g / count),
    b: Math.round(total.b / count),
  });
};

/** h in degrees, s and l in 0..1. */
const hslToRgb = (h: number, s: number, l: number): RGB => {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return { r: f(0), g: f(8), b: f(4) };
};

/**
 * Any hue, with enough saturation to read as a real color. Saturation and
 * lightness are capped so no channel sits too close to 0 or 255, which would
 * leave the ingredients no room to vary on that channel.
 */
const randomColor = (rng: Rng): string => {
  const h = rng() * 360;
  const s = SATURATION.min + rng() * (SATURATION.max - SATURATION.min);
  const l = LIGHTNESS.min + rng() * (LIGHTNESS.max - LIGHTNESS.min);
  return rgbToHex(hslToRgb(h, s, l));
};

/**
 * Builds the board for a puzzle number. The same number always gives the
 * same board, so boards are never stored.
 *
 * The board has the 3 ingredients, 4 more groups of 3 made the same way
 * (each also averages to the target, which is what makes the puzzle hard),
 * and 1 filler tile near a random ingredient.
 */
export const generatePuzzle = (puzzleNumber: number): Solution => {
  const rng = createRng(puzzleNumber * 2654435761);
  const color = randomColor(rng);

  const ingredients = divide(rng, color, INGREDIENT_COUNT);
  const tiles = ingredients.map((hex) => ({ hex, correct: true }));

  for (let i = 0; i < DECOY_GROUPS; i++) {
    for (const hex of divide(rng, color, INGREDIENT_COUNT)) {
      tiles.push({ hex, correct: false });
    }
  }

  while (tiles.length < TILE_COUNT) {
    const base = hexToRgb(
      ingredients[Math.floor(rng() * ingredients.length)] ?? color
    );
    const filler: RGB = { r: 0, g: 0, b: 0 };
    for (const c of CHANNELS) {
      filler[c] = Math.min(Math.floor(rng() * NOISE) + base[c], 255);
    }
    tiles.push({ hex: rgbToHex(filler), correct: false });
  }

  const shuffled = shuffle(rng, tiles);
  return {
    color,
    tiles: shuffled.map((t) => t.hex),
    answer: shuffled.flatMap((t, i) => (t.correct ? [i] : [])),
  };
};

/** Strips the answer so the board can be sent to the player. */
export const toPuzzle = ({ color, tiles }: Solution): Puzzle => ({
  color,
  tiles,
});

export type GuessResult = {
  /** The tiles the player submitted. */
  tiles: number[];
  /** The submitted tiles that are ingredients. */
  correct: number[];
};

export type GameStatus = 'playing' | 'won' | 'lost';

/** A player's progress on a puzzle, as the server reports it. */
export type GameState = {
  guesses: GuessResult[];
  status: GameStatus;
  /** The ingredients, revealed only once the game is over. */
  answer: number[] | null;
};

/** A guess is exactly 3 distinct tile indices. */
export const isValidGuess = (value: unknown): value is number[] =>
  Array.isArray(value) &&
  value.length === INGREDIENT_COUNT &&
  value.every((v) => Number.isInteger(v) && v >= 0 && v < TILE_COUNT) &&
  new Set(value).size === value.length;

/** Scores a list of raw guesses against the answer. */
export const evaluateGuesses = (
  answer: readonly number[],
  guesses: readonly (readonly number[])[]
): GameState => {
  const results = guesses.map((tiles) => ({
    tiles: [...tiles],
    correct: tiles.filter((t) => answer.includes(t)),
  }));
  const won = results.some((g) => g.correct.length === INGREDIENT_COUNT);
  const status: GameStatus = won
    ? 'won'
    : results.length >= ALLOWED_GUESSES
      ? 'lost'
      : 'playing';
  return {
    guesses: results,
    status,
    answer: status === 'playing' ? null : [...answer],
  };
};

/** Tiles found to be ingredients so far. */
export const foundTiles = (game: GameState): number[] => [
  ...new Set(game.guesses.flatMap((g) => g.correct)),
];

/** Tiles the player has submitted in any guess. */
export const chosenTiles = (game: GameState): number[] => [
  ...new Set(game.guesses.flatMap((g) => g.tiles)),
];
