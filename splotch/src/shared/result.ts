import { ALLOWED_GUESSES, INGREDIENT_COUNT, type GameState } from './puzzle';

/** One square per guess: green = all correct, yellow = some, red = none. */
export const guessEmoji = (game: GameState): string =>
  game.guesses
    .map((g) =>
      g.correct.length === INGREDIENT_COUNT
        ? '🟩'
        : g.correct.length === 0
          ? '🟥'
          : '🟨'
    )
    .join('');

/** Spoiler-free summary of a result, used for comments and the share sheet. */
export const formatResult = (puzzleNumber: number, game: GameState): string => {
  const score =
    game.status === 'won'
      ? `${game.guesses.length}/${ALLOWED_GUESSES}`
      : `X/${ALLOWED_GUESSES}`;
  return `Splotch #${puzzleNumber} ${score}\n\n${guessEmoji(game)}`;
};
