import { redis } from '@devvit/web/server';
import type {
  LeaderboardEntry,
  LeaderboardResponse,
  PuzzleStats,
} from '../../shared/api';
import { keys } from './keys';

export const getBestScore = async (
  postId: string,
  userId: string
): Promise<number | null> => {
  const raw = await redis.hGet(keys.bestScores(postId), userId);
  const n = raw ? Number.parseInt(raw, 10) : NaN;
  return Number.isNaN(n) ? null : n;
};

export const getStats = async (postId: string): Promise<PuzzleStats> => {
  const key = keys.leaderboard(postId);
  const [players, top] = await Promise.all([
    redis.zCard(key),
    redis.zRange(key, 0, 0, { by: 'rank', reverse: true }),
  ]);
  const topEntry = top[0];
  return {
    players,
    topScore: topEntry ? Math.floor(topEntry.score) : null,
  };
};

/**
 * Leaderboard score = tiles connected, plus a fractional tie-breaker that is
 * larger for earlier times, so earlier players rank higher on equal scores.
 */
const leaderboardScore = (score: number) =>
  score + (1 - Math.floor(Date.now() / 1000) / 1e10);

/** Records a finished run. Returns the user's best score after this run. */
export const recordScore = async (
  postId: string,
  userId: string,
  username: string | undefined,
  score: number
): Promise<{ best: number; improved: boolean }> => {
  const previous = await getBestScore(postId, userId);
  if (previous !== null && previous >= score) {
    return { best: previous, improved: false };
  }
  await redis.hSet(keys.bestScores(postId), { [userId]: String(score) });
  if (username) {
    await redis.zAdd(keys.leaderboard(postId), {
      member: username,
      score: leaderboardScore(score),
    });
  }
  return { best: score, improved: true };
};

export const getLeaderboard = async (
  postId: string,
  username: string | undefined,
  limit = 10
): Promise<LeaderboardResponse> => {
  const key = keys.leaderboard(postId);
  const [top, total, myRank, myScore] = await Promise.all([
    redis.zRange(key, 0, limit - 1, { by: 'rank', reverse: true }),
    redis.zCard(key),
    username ? redis.zRank(key, username) : Promise.resolve(undefined),
    username ? redis.zScore(key, username) : Promise.resolve(undefined),
  ]);

  const entries: LeaderboardEntry[] = top.map((entry, i) => ({
    rank: i + 1,
    username: entry.member,
    score: Math.floor(entry.score),
  }));

  // zRank is ascending; convert to a descending rank.
  const me =
    username !== undefined && myRank !== undefined && myScore !== undefined
      ? { rank: total - myRank, username, score: Math.floor(myScore) }
      : null;

  return { type: 'leaderboard', entries, me, total };
};
