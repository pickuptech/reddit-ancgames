import { Hono } from 'hono';
import { getOrCreateTodaysPost } from '../core/post';

export const scheduler = new Hono();

/**
 * Runs shortly after midnight New York time (cron covers both EST and EDT;
 * the extra run is a no-op because creation is idempotent per date).
 */
scheduler.post('/daily-post', async (c) => {
  try {
    const { postId, created } = await getOrCreateTodaysPost();
    console.log(
      created
        ? `Created daily puzzle ${postId}`
        : `Daily puzzle exists ${postId}`
    );
    return c.json({ status: 'success' }, 200);
  } catch (error) {
    console.error(`Daily post error: ${error}`);
    return c.json({ status: 'error' }, 500);
  }
});
