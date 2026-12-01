import type { Puzzle } from './puzzle';

export type PuzzleStats = {
  /** Users who have completed the puzzle at least once. */
  players: number;
  /** Highest score anyone has posted, or null if nobody has finished. */
  topScore: number | null;
};

export type InitResponse = {
  type: 'init';
  postId: string;
  puzzleNumber: number;
  puzzle: Puzzle;
  username: string | null;
  /** The current user's best score on this puzzle. */
  best: number | null;
  commented: boolean;
  stats: PuzzleStats;
};

export type SubmitRequest = {
  path: number[];
};

export type SubmitResponse =
  | {
      type: 'submit';
      status: 'ok';
      score: number;
      best: number;
      improved: boolean;
      stats: PuzzleStats;
    }
  | {
      type: 'submit';
      status: 'invalid';
    };

export type LeaderboardEntry = {
  rank: number;
  username: string;
  score: number;
};

export type LeaderboardResponse = {
  type: 'leaderboard';
  entries: LeaderboardEntry[];
  me: LeaderboardEntry | null;
  total: number;
};

export type CommentResponse = {
  type: 'comment';
  status: 'ok' | 'already-commented' | 'not-finished';
};

export type ErrorResponse = {
  status: 'error';
  message: string;
};
