import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context, reddit } from '@devvit/web/server';
import { generatePuzzle } from '../../shared/puzzle';
import { resetGame } from '../core/game';
import { getOrCreateTodaysPost, getPuzzleNumberForPost } from '../core/post';

export const menu = new Hono();

menu.post('/post-create', async (c) => {
  try {
    const { postId, created } = await getOrCreateTodaysPost();
    return c.json<UiResponse>(
      {
        showToast: created
          ? "Created today's puzzle"
          : "Today's puzzle already exists",
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${postId}`,
      },
      200
    );
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    return c.json<UiResponse>(
      { showToast: "Failed to create today's puzzle" },
      400
    );
  }
});

/** Clears the moderator's own guesses on this post so they can replay it. */
menu.post('/reset-progress', async (c) => {
  try {
    const { postId, userId } = context;
    if (!postId || !userId) {
      return c.json<UiResponse>({ showToast: 'Open a puzzle post first' }, 400);
    }
    const puzzleNumber = await getPuzzleNumberForPost(postId, context.postData);
    const username = await reddit.getCurrentUsername();
    await resetGame(postId, userId, username, generatePuzzle(puzzleNumber));
    return c.json<UiResponse>(
      {
        showToast: 'Your progress on this puzzle was reset',
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${postId}`,
      },
      200
    );
  } catch (error) {
    console.error(`Error resetting progress: ${error}`);
    return c.json<UiResponse>({ showToast: 'Failed to reset progress' }, 400);
  }
});
