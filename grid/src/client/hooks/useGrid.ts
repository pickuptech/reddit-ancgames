import { useCallback, useEffect, useState } from 'react';
import { showToast } from '@devvit/web/client';
import type { InitResponse, PuzzleStats } from '../../shared/api';
import {
  canExtend,
  isComplete,
  isValidSolution,
  type Puzzle,
} from '../../shared/puzzle';
import { api, ApiError } from '../lib/api';

export type GridData = {
  postId: string;
  puzzleNumber: number;
  puzzle: Puzzle;
  best: number | null;
  commented: boolean;
  stats: PuzzleStats;
};

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: GridData };

export type RunResult = {
  score: number;
  improved: boolean;
};

const pathKey = (postId: string) => `grid:path:${postId}`;

/** Restores an in-progress path from this device, if it's still legal. */
const loadPath = (postId: string, puzzle: Puzzle): number[] => {
  try {
    const raw = localStorage.getItem(pathKey(postId));
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (
      Array.isArray(parsed) &&
      parsed.every((n) => typeof n === 'number') &&
      parsed[0] === puzzle.start &&
      parsed.every(
        (n, i) => i === 0 || canExtend(puzzle, parsed.slice(0, i), n)
      )
    ) {
      return parsed;
    }
  } catch {
    // Storage unavailable or corrupt; start fresh.
  }
  return [puzzle.start];
};

const savePath = (postId: string, path: number[]) => {
  try {
    localStorage.setItem(pathKey(postId), JSON.stringify(path));
  } catch {
    // Non-essential convenience.
  }
};

const fromInit = (res: InitResponse): GridData => ({
  postId: res.postId,
  puzzleNumber: res.puzzleNumber,
  puzzle: res.puzzle,
  best: res.best,
  commented: res.commented,
  stats: res.stats,
});

export const useGrid = () => {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [path, setPath] = useState<number[]>([]);
  const [result, setResult] = useState<RunResult | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .init()
      .then((res) => {
        if (cancelled) return;
        const data = fromInit(res);
        const restored = loadPath(data.postId, data.puzzle);
        setState({ status: 'ready', data });
        // A restored finished path was already submitted; show it as done.
        setPath(restored);
        if (isComplete(data.puzzle, restored) && data.best !== null) {
          setResult({ score: restored.length, improved: false });
        }
      })
      .catch((err: unknown) => {
        console.error('Failed to load puzzle', err);
        if (!cancelled) {
          setState({
            status: 'error',
            message: err instanceof Error ? err.message : 'Failed to load',
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const data = state.status === 'ready' ? state.data : undefined;

  const submit = useCallback(
    async (finished: number[]) => {
      if (!data) return;
      setSubmitting(true);
      try {
        const res = await api.submit(finished);
        if (res.status === 'invalid') {
          showToast('That path is not valid');
          return;
        }
        setResult({ score: res.score, improved: res.improved });
        setState((prev) =>
          prev.status === 'ready'
            ? {
                status: 'ready',
                data: { ...prev.data, best: res.best, stats: res.stats },
              }
            : prev
        );
      } catch (err) {
        console.error('Failed to submit', err);
        showToast(
          err instanceof ApiError && err.status === 401
            ? 'Log in to save your score'
            : 'Could not save your score. Try again.'
        );
      } finally {
        setSubmitting(false);
      }
    },
    [data]
  );

  const updatePath = useCallback(
    (next: number[]) => {
      if (!data) return;
      setPath(next);
      savePath(data.postId, next);
      if (isComplete(data.puzzle, next) && isValidSolution(data.puzzle, next)) {
        void submit(next);
      }
    },
    [data, submit]
  );

  /**
   * Handles a tile being tapped or dragged onto:
   * - an adjacent free tile extends the path
   * - a tile already on the path trims the path back to it
   */
  const selectTile = useCallback(
    (index: number) => {
      if (!data || result || submitting) return;
      const existing = path.indexOf(index);
      if (existing !== -1) {
        if (existing !== path.length - 1)
          updatePath(path.slice(0, existing + 1));
        return;
      }
      if (canExtend(data.puzzle, path, index)) updatePath([...path, index]);
    },
    [data, path, result, submitting, updatePath]
  );

  const reset = useCallback(() => {
    if (!data) return;
    setResult(null);
    updatePath([data.puzzle.start]);
  }, [data, updatePath]);

  const postComment = useCallback(async () => {
    try {
      const res = await api.comment();
      if (res.status === 'ok' || res.status === 'already-commented') {
        setState((prev) =>
          prev.status === 'ready'
            ? { status: 'ready', data: { ...prev.data, commented: true } }
            : prev
        );
      }
      showToast(
        res.status === 'ok'
          ? 'Score posted!'
          : res.status === 'already-commented'
            ? 'You already posted your score'
            : 'Finish the puzzle first'
      );
    } catch (err) {
      console.error('Failed to post comment', err);
      showToast('Could not post comment');
    }
  }, []);

  return {
    state,
    path,
    result,
    submitting,
    selectTile,
    reset,
    postComment,
  };
};
