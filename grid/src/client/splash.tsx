import './index.css';

import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { InitResponse } from '../shared/api';
import { api } from './lib/api';

const puzzleNumberFromPostData = (): number | undefined => {
  const value = context.postData?.puzzleNumber;
  return typeof value === 'number' ? value : undefined;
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
  const best = data?.best ?? null;

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-5xl">
        Grid{puzzleNumber !== undefined ? ` #${puzzleNumber}` : ''}
      </h1>
      <p className="max-w-xs font-light">
        Draw a path from start to end. The more tiles you connect, the higher
        your score.
      </p>
      {best !== null && (
        <p className="text-mallard-700 dark:text-mallard-200">
          Your best: {best}
        </p>
      )}
      <button
        type="button"
        className="h-11 cursor-pointer rounded-full bg-bourbon-800 px-8 text-lg text-serria-50 active:scale-95 dark:bg-bourbon-900 dark:text-bourbon-200"
        onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
      >
        {best !== null ? 'Beat your score' : 'Play'}
      </button>
      {data && (
        <p className="text-xs font-light">
          {data.stats.players} {data.stats.players === 1 ? 'player' : 'players'}
          {data.stats.topScore !== null &&
            ` · top score ${data.stats.topScore}`}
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
