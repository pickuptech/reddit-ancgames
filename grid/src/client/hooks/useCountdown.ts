import { useEffect, useState } from 'react';
import { formatDuration, getMsUntilNextPuzzle } from '../../shared/time';

/** HH:MM:SS until the next daily puzzle, updated every second. */
export const useCountdown = (): string => {
  const [remaining, setRemaining] = useState(() =>
    formatDuration(getMsUntilNextPuzzle())
  );

  useEffect(() => {
    const id = setInterval(() => {
      setRemaining(formatDuration(getMsUntilNextPuzzle()));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return remaining;
};
