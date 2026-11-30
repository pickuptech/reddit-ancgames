import { Hono } from 'hono';
import type { Context } from 'hono';
import { context, reddit, redis } from '@devvit/web/server';
import type {
  CommentResponse,
  ErrorResponse,
  InitResponse,
  LeaderboardResponse,
  SubmitRequest,
  SubmitResponse,
} from '../../shared/api';
import { generatePuzzle, isValidSolution } from '../../shared/puzzle';
import { formatResult } from '../../shared/result';
import {
  getBestScore,
  getLeaderboard,
  getStats,
  recordScore,
} from '../core/game';
import { keys } from '../core/keys';
import { getPuzzleNumberForPost } from '../core/post';

export const api = new Hono();

const error = (c: Context, message: string, status: 400 | 401 | 404 | 500) =>
  c.json<ErrorResponse>({ status: 'error', message }, status);

/** Resolves the post's puzzle, or undefined if this isn't a puzzle post. */
const getPuzzle = async () => {
  const { postId } = context;
  if (!postId) return undefined;
  const puzzleNumber = await getPuzzleNumberForPost(postId, context.postData);
  return { postId, puzzleNumber, puzzle: generatePuzzle(puzzleNumber) };
};

const isNumberArray = (value: unknown): value is number[] =>
  Array.isArray(value) && value.every((v) => Number.isInteger(v));

api.get('/init', async (c) => {
  try {
    const found = await getPuzzle();
    if (!found) return error(c, 'This post is not a Grid puzzle', 404);
    const { postId, puzzleNumber, puzzle } = found;
    const { userId } = context;

    const [username, best, commented, stats] = await Promise.all([
      reddit.getCurrentUsername(),
      userId ? getBestScore(postId, userId) : Promise.resolve(null),
      userId
        ? redis.hGet(keys.commented(postId), userId)
        : Promise.resolve(undefined),
      getStats(postId),
    ]);

    return c.json<InitResponse>({
      type: 'init',
      postId,
      puzzleNumber,
      puzzle,
      username: username ?? null,
      best,
      commented: commented !== undefined,
      stats,
    });
  } catch (e) {
    console.error('API init error:', e);
    return error(c, 'Failed to load puzzle', 500);
  }
});

api.post('/submit', async (c) => {
  try {
    const found = await getPuzzle();
    if (!found) return error(c, 'This post is not a Grid puzzle', 404);
    const { postId, puzzle } = found;
    const { userId } = context;
    if (!userId) return error(c, 'Log in to play', 401);

    const body = await c.req.json<Partial<SubmitRequest>>();
    if (!isNumberArray(body.path) || !isValidSolution(puzzle, body.path)) {
      return c.json<SubmitResponse>({ type: 'submit', status: 'invalid' });
    }

    const score = body.path.length;
    const username = await reddit.getCurrentUsername();
    const { best, improved } = await recordScore(
      postId,
      userId,
      username,
      score
    );

    return c.json<SubmitResponse>({
      type: 'submit',
      status: 'ok',
      score,
      best,
      improved,
      stats: await getStats(postId),
    });
  } catch (e) {
    console.error('API submit error:', e);
    return error(c, 'Failed to submit score', 500);
  }
});

api.get('/leaderboard', async (c) => {
  try {
    const { postId } = context;
    if (!postId) return error(c, 'postId missing from context', 400);
    const username = await reddit.getCurrentUsername();
    return c.json<LeaderboardResponse>(await getLeaderboard(postId, username));
  } catch (e) {
    console.error('API leaderboard error:', e);
    return error(c, 'Failed to load leaderboard', 500);
  }
});

/** Posts the user's best score as a comment on the puzzle post. */
api.post('/comment', async (c) => {
  try {
    const found = await getPuzzle();
    if (!found) return error(c, 'This post is not a Grid puzzle', 404);
    const { postId, puzzleNumber } = found;
    const { userId } = context;
    if (!userId) return error(c, 'Log in to comment', 401);

    const best = await getBestScore(postId, userId);
    if (best === null) {
      return c.json<CommentResponse>({
        type: 'comment',
        status: 'not-finished',
      });
    }

    // Claim first so a double-tap can't post twice.
    const claimed = await redis.hSetNX(keys.commented(postId), userId, '1');
    if (claimed === 0) {
      return c.json<CommentResponse>({
        type: 'comment',
        status: 'already-commented',
      });
    }

    try {
      await reddit.submitComment({
        id: postId,
        text: formatResult(puzzleNumber, best),
        runAs: 'USER',
      });
    } catch (e) {
      await redis.hDel(keys.commented(postId), [userId]);
      throw e;
    }

    return c.json<CommentResponse>({ type: 'comment', status: 'ok' });
  } catch (e) {
    console.error('API comment error:', e);
    return error(c, 'Failed to post comment', 500);
  }
});
