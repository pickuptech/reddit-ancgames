import { redis } from '@devvit/web/server';
import type {
  LeaderboardEntry,
  LeaderboardResponse,
  PuzzleStats,
} from '../../shared/api';
import {
  evaluateGuesses,
  isValidGuess,
  type GameState,
  type Solution,
} from '../../shared/puzzle';
import { keys } from './keys';

const parseGuesses = (raw: string | undefined): number[][] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isValidGuess) : [];
  } catch {
    return [];
  }
};

export const getGame = async (
  postId: string,
  userId: string | undefined,
  solution: Solution
): Promise<GameState> => {
  const raw = userId
    ? await redis.get(keys.guesses(postId, userId))
    : undefined;
  return evaluateGuesses(solution.answer, parseGuesses(raw));
};

/**
 * Clears a user's progress on a post so they can play it again, and undoes
 * what their finished game added to the stats, leaderboard and comment flag.
 * Intended for moderators testing the app.
 */
export const resetGame = async (
  postId: string,
  userId: string,
  username: string | undefined,
  solution: Solution
): Promise<void> => {
  const { status } = await getGame(postId, userId, solution);
  await redis.del(keys.guesses(postId, userId));
  await redis.hDel(keys.commented(postId), [userId]);
  if (status !== 'playing') {
    await redis.hIncrBy(keys.stats(postId), 'players', -1);
  }
  if (status === 'won') {
    await redis.hIncrBy(keys.stats(postId), 'solved', -1);
    if (username) await redis.zRem(keys.leaderboard(postId), [username]);
  }
};

export const getStats = async (postId: string): Promise<PuzzleStats> => {
  const raw = await redis.hGetAll(keys.stats(postId));
  const count = (field: string) => {
    const n = Number.parseInt(raw[field] ?? '0', 10);
    return Number.isNaN(n) ? 0 : n;
  };
  return { players: count('players'), solved: count('solved') };
};

/**
 * Leaderboard score = guesses used, plus a fractional tie-breaker that is
 * smaller for earlier times, so earlier players rank higher on equal scores.
 */
const leaderboardScore = (guesses: number) =>
  guesses + Math.floor(Date.now() / 1000) / 1e10;

export type GuessOutcome =
  | { status: 'ok'; game: GameState }
  | { status: 'game-over' }
  | { status: 'conflict' };

/**
 * Appends a guess to the user's game. Runs in a transaction watching the
 * user's guesses, so a double-submit can't overwrite a guess or record a
 * finished game twice.
 */
export const recordGuess = async (
  postId: string,
  userId: string,
  username: string | undefined,
  solution: Solution,
  tiles: number[]
): Promise<GuessOutcome> => {
  const key = keys.guesses(postId, userId);
  const txn = await redis.watch(key);
  const previous = parseGuesses(await redis.get(key));

  if (evaluateGuesses(solution.answer, previous).status !== 'playing') {
    await txn.unwatch();
    return { status: 'game-over' };
  }

  const guesses = [...previous, tiles];
  const game = evaluateGuesses(solution.answer, guesses);

  await txn.multi();
  await txn.set(key, JSON.stringify(guesses));
  if (game.status !== 'playing') {
    await txn.hIncrBy(keys.stats(postId), 'players', 1);
  }
  if (game.status === 'won') {
    await txn.hIncrBy(keys.stats(postId), 'solved', 1);
    if (username) {
      await txn.zAdd(keys.leaderboard(postId), {
        member: username,
        score: leaderboardScore(guesses.length),
      });
    }
  }
  const result: unknown = await txn.exec();
  // exec gives no results when the watched key changed underneath us.
  if (!Array.isArray(result) || result.length === 0) {
    return { status: 'conflict' };
  }
  return { status: 'ok', game };
};

export const getLeaderboard = async (
  postId: string,
  username: string | undefined,
  limit = 10
): Promise<LeaderboardResponse> => {
  const key = keys.leaderboard(postId);
  const [top, total, myRank, myScore] = await Promise.all([
    redis.zRange(key, 0, limit - 1, { by: 'rank' }),
    redis.zCard(key),
    username ? redis.zRank(key, username) : Promise.resolve(undefined),
    username ? redis.zScore(key, username) : Promise.resolve(undefined),
  ]);

  const entries: LeaderboardEntry[] = top.map((entry, i) => ({
    rank: i + 1,
    username: entry.member,
    guesses: Math.floor(entry.score),
  }));

  const me =
    username !== undefined && myRank !== undefined && myScore !== undefined
      ? { rank: myRank + 1, username, guesses: Math.floor(myScore) }
      : null;

  return { type: 'leaderboard', entries, me, total };
};
