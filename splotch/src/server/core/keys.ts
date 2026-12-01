/** All Redis keys in one place. */
export const keys = {
  /** Incrementing counter; the next puzzle number to hand out. */
  puzzleCounter: 'puzzle:counter',
  /** Hash: puzzle date (YYYY-MM-DD, New York) -> postId. */
  dailyPosts: 'puzzle:daily-posts',
  /** Puzzle number for a post. */
  postPuzzle: (postId: string) => `post:${postId}:puzzle`,
  /** JSON list of a user's guesses (tile indices) on this post. */
  guesses: (postId: string, userId: string) =>
    `post:${postId}:guesses:${userId}`,
  /** Hash: 'players' and 'solved' counters for this post. */
  stats: (postId: string) => `post:${postId}:stats`,
  /** Sorted set: username -> guesses used to solve (lower is better). */
  leaderboard: (postId: string) => `post:${postId}:leaderboard`,
  /** Hash: userId -> '1' once a user has posted their result as a comment. */
  commented: (postId: string) => `post:${postId}:commented`,
};
