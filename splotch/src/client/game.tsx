import './index.css';

import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { INGREDIENT_COUNT } from '../shared/puzzle';
import { Board } from './components/Board';
import { Guesses } from './components/Guesses';
import { InfoIcon } from './components/Icons';
import { InfoDialog } from './components/InfoDialog';
import { ResultPanel } from './components/ResultPanel';
import { useSplotch } from './hooks/useSplotch';
import { cx } from './lib/cx';

const INFO_SEEN_KEY = 'splotch:info-seen';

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
  const { state, selected, submitting, toggleTile, submitGuess, postComment } =
    useSplotch();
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
  const canSubmit = selected.length === INGREDIENT_COUNT && !submitting;

  return (
    <div className="mx-auto flex min-h-full max-w-sm flex-col gap-4 p-4">
      <header className="flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-4xl">Splotch #{data.puzzleNumber}</h1>
          <div className="font-light">Find the ingredients for the color.</div>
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

      <Board
        puzzle={data.puzzle}
        game={data.game}
        selected={selected}
        onToggle={toggleTile}
      />

      <Guesses game={data.game} />

      {data.game.status !== 'playing' ? (
        <ResultPanel data={data} onComment={postComment} />
      ) : !data.loggedIn ? (
        <div className="text-center font-light">Log in to Reddit to play.</div>
      ) : (
        <button
          type="button"
          className={cx(
            'cursor-pointer rounded-md p-4 text-woodsmoke-50 disabled:cursor-default dark:text-woodsmoke-950',
            canSubmit
              ? 'bg-dove-900 dark:bg-dove-100'
              : 'bg-dove-500 dark:bg-dove-300'
          )}
          disabled={!canSubmit}
          onClick={() => void submitGuess()}
        >
          {submitting
            ? 'Checking…'
            : `Submit (${selected.length} of ${INGREDIENT_COUNT})`}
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
