import { Hono } from 'hono';
import type { Context } from 'hono';
import { context, reddit, redis } from '@devvit/web/server';
import type {
  CommentResponse,
  ErrorResponse,
  GuessRequest,
  GuessResponse,
  InitResponse,
  LeaderboardResponse,
} from '../../shared/api';
import { generatePuzzle, isValidGuess, toPuzzle } from '../../shared/puzzle';
import { formatResult } from '../../shared/result';
import { getGame, getLeaderboard, getStats, recordGuess } from '../core/game';
import { keys } from '../core/keys';
import { getPuzzleNumberForPost } from '../core/post';

export const api = new Hono();

const error = (
  c: Context,
  message: string,
  status: 400 | 401 | 404 | 409 | 500
) => c.json<ErrorResponse>({ status: 'error', message }, status);

/** Resolves the post's puzzle, or undefined if this isn't a puzzle post. */
const getPuzzle = async () => {
  const { postId } = context;
  if (!postId) return undefined;
  const puzzleNumber = await getPuzzleNumberForPost(postId, context.postData);
  return { postId, puzzleNumber, solution: generatePuzzle(puzzleNumber) };
};

api.get('/init', async (c) => {
  try {
    const found = await getPuzzle();
    if (!found) return error(c, 'This post is not a Splotch puzzle', 404);
    const { postId, puzzleNumber, solution } = found;
    const { userId } = context;

    const [username, game, commented, stats] = await Promise.all([
      reddit.getCurrentUsername(),
      getGame(postId, userId, solution),
      userId
        ? redis.hGet(keys.commented(postId), userId)
        : Promise.resolve(undefined),
      getStats(postId),
    ]);

    return c.json<InitResponse>({
      type: 'init',
      postId,
      puzzleNumber,
      puzzle: toPuzzle(solution),
      username: username ?? null,
      game,
      commented: commented !== undefined,
      stats,
    });
  } catch (e) {
    console.error('API init error:', e);
    return error(c, 'Failed to load puzzle', 500);
  }
});

api.post('/guess', async (c) => {
  try {
    const found = await getPuzzle();
    if (!found) return error(c, 'This post is not a Splotch puzzle', 404);
    const { postId, solution } = found;
    const { userId } = context;
    if (!userId) return error(c, 'Log in to play', 401);

    const body = await c.req.json<Partial<GuessRequest>>();
    if (!isValidGuess(body.tiles)) {
      return c.json<GuessResponse>({ type: 'guess', status: 'invalid' });
    }

    const username = await reddit.getCurrentUsername();
    const outcome = await recordGuess(
      postId,
      userId,
      username,
      solution,
      body.tiles
    );
    if (outcome.status === 'conflict') {
      return error(c, 'Another guess was in progress. Try again.', 409);
    }
    if (outcome.status === 'game-over') {
      return c.json<GuessResponse>({ type: 'guess', status: 'game-over' });
    }

    return c.json<GuessResponse>({
      type: 'guess',
      status: 'ok',
      game: outcome.game,
      stats: await getStats(postId),
    });
  } catch (e) {
    console.error('API guess error:', e);
    return error(c, 'Failed to submit guess', 500);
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

/** Posts the user's result as a comment on the puzzle post. */
api.post('/comment', async (c) => {
  try {
    const found = await getPuzzle();
    if (!found) return error(c, 'This post is not a Splotch puzzle', 404);
    const { postId, puzzleNumber, solution } = found;
    const { userId } = context;
    if (!userId) return error(c, 'Log in to comment', 401);

    const game = await getGame(postId, userId, solution);
    if (game.status === 'playing') {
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
        text: formatResult(puzzleNumber, game),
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
