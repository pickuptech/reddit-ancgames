import './index.css';

import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { isComplete } from '../shared/puzzle';
import { Board } from './components/Board';
import { InfoIcon } from './components/Icons';
import { InfoDialog } from './components/InfoDialog';
import { ResultPanel } from './components/ResultPanel';
import { useGrid } from './hooks/useGrid';

const INFO_SEEN_KEY = 'grid:info-seen';

const hasSeenInfo = (): boolean => {
  try {
    return localStorage.getItem(INFO_SEEN_KEY) === '1';
  } catch {
    return false;
  }
};

const markInfoSeen = () => {
  try {
    localStorage.setItem(INFO_SEEN_KEY, '1');
  } catch {
    // Storage can be unavailable in some webviews; the dialog just reappears.
  }
};

export const App = () => {
  const { state, path, result, submitting, selectTile, reset, postComment } =
    useGrid();
  const [infoOpen, setInfoOpen] = useState(() => !hasSeenInfo());

  const closeInfo = () => {
    markInfoSeen();
    setInfoOpen(false);
  };

  if (state.status === 'loading') {
    return (
      <div className="flex h-full items-center justify-center text-xl">
        Loading…
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="flex h-full items-center justify-center p-6 text-center text-xl">
        {state.message}
      </div>
    );
  }

  const { data } = state;
  const finished = isComplete(data.puzzle, path);

  return (
    <div className="mx-auto flex min-h-full max-w-sm flex-col gap-3 p-4">
      <header className="flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-4xl">Grid #{data.puzzleNumber}</h1>
          <div className="font-light">Connect tiles to earn points</div>
        </div>
        <button
          type="button"
          aria-label="How to play"
          className="cursor-pointer rounded-md p-2"
          onClick={() => setInfoOpen(true)}
        >
          <InfoIcon />
        </button>
      </header>

      <div className="flex items-baseline justify-between">
        <div className="text-xl">
          Score: <span className="tabular-nums">{path.length}</span>
        </div>
        <div className="text-sm font-light">
          {data.best !== null && <>Your best: {data.best} · </>}
          {data.stats.topScore !== null
            ? `Top: ${data.stats.topScore}`
            : 'No scores yet'}
        </div>
      </div>

      <Board
        puzzle={data.puzzle}
        path={path}
        disabled={finished || submitting}
        onSelect={selectTile}
      />

      {result ? (
        <ResultPanel
          data={data}
          result={result}
          onReset={reset}
          onComment={postComment}
        />
      ) : (
        <button
          type="button"
          className="cursor-pointer rounded-md bg-bourbon-800 p-2 text-serria-50 disabled:cursor-default disabled:opacity-50 dark:bg-bourbon-900 dark:text-bourbon-200"
          disabled={path.length <= 1 || submitting}
          onClick={reset}
        >
          {submitting ? 'Saving…' : 'Reset'}
        </button>
      )}

      {infoOpen && <InfoDialog onClose={closeInfo} />}
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
