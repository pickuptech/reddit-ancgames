import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { getOrCreateTodaysPost } from '../core/post';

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
