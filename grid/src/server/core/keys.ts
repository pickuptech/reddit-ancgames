/** All Redis keys in one place. */
export const keys = {
  /** Incrementing counter; the next puzzle number to hand out. */
  puzzleCounter: 'puzzle:counter',
  /** Hash: puzzle date (YYYY-MM-DD, New York) -> postId. */
  dailyPosts: 'puzzle:daily-posts',
  /** Puzzle number for a post. */
  postPuzzle: (postId: string) => `post:${postId}:puzzle`,
  /** Hash: userId -> best score on this post. */
  bestScores: (postId: string) => `post:${postId}:best`,
  /** Sorted set: username -> best score (higher is better). */
  leaderboard: (postId: string) => `post:${postId}:leaderboard`,
  /** Hash: userId -> '1' once a user has posted their score as a comment. */
  commented: (postId: string) => `post:${postId}:commented`,
};
