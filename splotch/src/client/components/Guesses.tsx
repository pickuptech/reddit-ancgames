import {
  ALLOWED_GUESSES,
  INGREDIENT_COUNT,
  type GameState,
} from '../../shared/puzzle';
import { cx } from '../lib/cx';

const pipStyle = (correct: number | undefined): string => {
  if (correct === undefined) return 'bg-dove-500 dark:bg-dove-300';
  if (correct === INGREDIENT_COUNT)
    return 'bg-killarney-700 dark:bg-killarney-500';
  if (correct === 0) return 'bg-thorns-700 dark:bg-thorns-500';
  return 'bg-energy-600 dark:bg-energy-500';
};

/** One pip per guess: green = all correct, yellow = some, red = none, grey = unused. */
export const Guesses = ({ game }: { game: GameState }) => {
  if (game.guesses.length === 0) return null;

  // After a win, only the guesses used are shown.
  const slots = game.status === 'won' ? game.guesses.length : ALLOWED_GUESSES;

  return (
    <ul className="flex justify-center gap-2" aria-label="Guesses">
      {Array.from({ length: slots }, (_, i) => {
        const correct = game.guesses[i]?.correct.length;
        return (
          <li
            key={i}
            className={cx('h-6 w-4 rounded-full', pipStyle(correct))}
            aria-label={
              correct === undefined
                ? 'Unused guess'
                : `${correct} of ${INGREDIENT_COUNT} correct`
            }
          />
        );
      })}
    </ul>
  );
};
