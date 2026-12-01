import { useCallback, useEffect, useState } from 'react';
import { showToast } from '@devvit/web/client';
import type { InitResponse, PuzzleStats } from '../../shared/api';
import {
  INGREDIENT_COUNT,
  foundTiles,
  type GameState,
  type Puzzle,
} from '../../shared/puzzle';
import { api, ApiError } from '../lib/api';

export type SplotchData = {
  postId: string;
  puzzleNumber: number;
  puzzle: Puzzle;
  loggedIn: boolean;
  game: GameState;
  commented: boolean;
  stats: PuzzleStats;
};

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: SplotchData };

const fromInit = (res: InitResponse): SplotchData => ({
  postId: res.postId,
  puzzleNumber: res.puzzleNumber,
  puzzle: res.puzzle,
  loggedIn: res.username !== null,
  game: res.game,
  commented: res.commented,
  stats: res.stats,
});

/** After a guess, the tiles found so far stay selected. */
const keptSelection = (game: GameState): number[] =>
  game.status === 'playing' ? foundTiles(game) : [];

export const useSplotch = () => {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [selected, setSelected] = useState<number[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .init()
      .then((res) => {
        if (cancelled) return;
        const data = fromInit(res);
        setState({ status: 'ready', data });
        setSelected(keptSelection(data.game));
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
  const playing = data?.game.status === 'playing';

  const toggleTile = useCallback(
    (index: number) => {
      if (!playing || submitting) return;
      setSelected((prev) => {
        if (prev.includes(index)) return prev.filter((t) => t !== index);
        if (prev.length >= INGREDIENT_COUNT) return prev;
        return [...prev, index];
      });
    },
    [playing, submitting]
  );

  const submitGuess = useCallback(async () => {
    if (!playing || submitting || selected.length !== INGREDIENT_COUNT) return;
    setSubmitting(true);
    try {
      const res = await api.guess(selected);
      if (res.status !== 'ok') {
        showToast(
          res.status === 'invalid'
            ? 'That guess is not valid'
            : 'This puzzle is already finished'
        );
        return;
      }
      const { game, stats } = res;
      setState((prev) =>
        prev.status === 'ready'
          ? { status: 'ready', data: { ...prev.data, game, stats } }
          : prev
      );
      setSelected(keptSelection(game));
    } catch (err) {
      console.error('Failed to submit guess', err);
      showToast(
        err instanceof ApiError && err.status === 401
          ? 'Log in to play'
          : err instanceof ApiError && err.status === 409
            ? err.message
            : 'Could not submit your guess. Try again.'
      );
    } finally {
      setSubmitting(false);
    }
  }, [playing, submitting, selected]);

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
          ? 'Result posted!'
          : res.status === 'already-commented'
            ? 'You already posted your result'
            : 'Finish the puzzle first'
      );
    } catch (err) {
      console.error('Failed to post comment', err);
      showToast('Could not post comment');
    }
  }, []);

  return {
    state,
    selected,
    submitting,
    toggleTile,
    submitGuess,
    postComment,
  };
};
