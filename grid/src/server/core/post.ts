import { reddit, redis } from '@devvit/web/server';
import { getPuzzleDateKey } from '../../shared/time';
import { keys } from './keys';

const PENDING = 'pending';

export const createPuzzlePost = async (puzzleNumber: number) => {
  const post = await reddit.submitCustomPost({
    title: `Grid #${puzzleNumber} - daily path puzzle`,
    postData: { puzzleNumber },
    textFallback: {
      text: `Grid #${puzzleNumber}: connect the start tile to the end tile through as many tiles as you can.`,
    },
  });
  await redis.set(keys.postPuzzle(post.id), String(puzzleNumber));
  return post;
};

/**
 * Returns today's puzzle post, creating it if it doesn't exist yet.
 * Safe to call repeatedly (cron, install trigger, menu item).
 */
export const getOrCreateTodaysPost = async (): Promise<{
  postId: string;
  created: boolean;
}> => {
  const dateKey = getPuzzleDateKey();

  // Claim today's slot so concurrent callers don't create duplicate posts.
  const claimed = await redis.hSetNX(keys.dailyPosts, dateKey, PENDING);
  if (!claimed) {
    const existing = await redis.hGet(keys.dailyPosts, dateKey);
    if (existing && existing !== PENDING) {
      return { postId: existing, created: false };
    }
    throw new Error(`Today's puzzle (${dateKey}) is still being created`);
  }

  try {
    const puzzleNumber = await redis.incrBy(keys.puzzleCounter, 1);
    const post = await createPuzzlePost(puzzleNumber);
    await redis.hSet(keys.dailyPosts, { [dateKey]: post.id });
    return { postId: post.id, created: true };
  } catch (error) {
    await redis.hDel(keys.dailyPosts, [dateKey]);
    throw error;
  }
};

const parsePuzzleNumber = (value: unknown): number | undefined => {
  const n =
    typeof value === 'number'
      ? value
      : typeof value === 'string'
        ? Number.parseInt(value, 10)
        : NaN;
  return Number.isInteger(n) && n > 0 ? n : undefined;
};

/**
 * Looks up the puzzle for a post. Falls back to the post's own postData, and
 * finally assigns a fresh puzzle number, so posts created before this code
 * existed (e.g. by the starter template or an older playtest) still work.
 */
export const getPuzzleNumberForPost = async (
  postId: string,
  postData: Record<string, unknown> | undefined
): Promise<number> => {
  const stored = parsePuzzleNumber(await redis.get(keys.postPuzzle(postId)));
  if (stored !== undefined) return stored;

  const fromPostData = parsePuzzleNumber(postData?.puzzleNumber);
  const puzzleNumber =
    fromPostData ?? (await redis.incrBy(keys.puzzleCounter, 1));
  await redis.set(keys.postPuzzle(postId), String(puzzleNumber));
  console.log(
    `Post ${postId} had no stored puzzle; using #${puzzleNumber}` +
      (fromPostData === undefined ? ' (newly assigned)' : ' (from postData)')
  );
  return puzzleNumber;
};
