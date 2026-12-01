import './index.css';

import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { InitResponse } from '../shared/api';
import { ALLOWED_GUESSES } from '../shared/puzzle';
import { api } from './lib/api';

const puzzleNumberFromPostData = (): number | undefined => {
  const value = context.postData?.puzzleNumber;
  return typeof value === 'number' ? value : undefined;
};

const statusLine = (data: InitResponse): string | undefined => {
  const used = data.game.guesses.length;
  switch (data.game.status) {
    case 'won':
      return `Solved in ${used} ${used === 1 ? 'guess' : 'guesses'}`;
    case 'lost':
      return 'Out of guesses. Try again tomorrow!';
    case 'playing':
      return used > 0
        ? `${used} of ${ALLOWED_GUESSES} guesses used`
        : undefined;
  }
};

const buttonLabel = (data: InitResponse | undefined): string => {
  if (!data || data.game.guesses.length === 0) return 'Play';
  return data.game.status === 'playing' ? 'Continue' : 'See results';
};

export const Splash = () => {
  const [data, setData] = useState<InitResponse>();

  useEffect(() => {
    api
      .init()
      .then(setData)
      .catch((err: unknown) => console.error('Splash init failed', err));
  }, []);

  const puzzleNumber = data?.puzzleNumber ?? puzzleNumberFromPostData();
  const status = data ? statusLine(data) : undefined;

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-5xl">
        Splotch{puzzleNumber !== undefined ? ` #${puzzleNumber}` : ''}
      </h1>
      {data && (
        <div
          className="h-16 w-40 rounded-md"
          style={{ backgroundColor: data.puzzle.color }}
          aria-label="Today's color"
        />
      )}
      <p className="max-w-xs font-light">
        Find the three colors that mix into today's color.
      </p>
      {status && (
        <p
          className={
            data?.game.status === 'won'
              ? 'text-killarney-700 dark:text-killarney-200'
              : undefined
          }
        >
          {status}
        </p>
      )}
      <button
        type="button"
        className="h-11 cursor-pointer rounded-full bg-dove-900 px-8 text-lg text-woodsmoke-50 active:scale-95 dark:bg-dove-100 dark:text-woodsmoke-950"
        onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
      >
        {buttonLabel(data)}
      </button>
      {data && (
        <p className="text-xs font-light">
          {data.stats.players} {data.stats.players === 1 ? 'player' : 'players'}{' '}
          · {data.stats.solved} solved
        </p>
      )}
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
