import type { GameState, Puzzle } from './puzzle';

export type PuzzleStats = {
  /** Users who have finished the puzzle (won or lost). */
  players: number;
  /** Users who found the ingredients. */
  solved: number;
};

export type InitResponse = {
  type: 'init';
  postId: string;
  puzzleNumber: number;
  puzzle: Puzzle;
  username: string | null;
  /** The current user's progress on this puzzle. */
  game: GameState;
  commented: boolean;
  stats: PuzzleStats;
};

export type GuessRequest = {
  tiles: number[];
};

export type GuessResponse =
  | {
      type: 'guess';
      status: 'ok';
      game: GameState;
      stats: PuzzleStats;
    }
  | {
      type: 'guess';
      status: 'invalid' | 'game-over';
    };

export type LeaderboardEntry = {
  rank: number;
  username: string;
  /** Guesses used to find the ingredients. Lower is better. */
  guesses: number;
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
