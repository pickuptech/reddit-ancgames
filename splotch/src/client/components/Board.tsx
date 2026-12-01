import {
  chosenTiles,
  foundTiles,
  mix,
  type GameState,
  type Puzzle,
} from '../../shared/puzzle';
import { Tile } from './Tile';

type Props = {
  puzzle: Puzzle;
  game: GameState;
  selected: number[];
  onToggle: (index: number) => void;
};

export const Board = ({ puzzle, game, selected, onToggle }: Props) => {
  const over = game.status !== 'playing';
  const found = foundTiles(game);
  const chosen = chosenTiles(game);
  const answer = game.answer ?? [];
  // Once the game is over, the ingredients are highlighted.
  const highlighted = over ? answer : selected;
  const showAverage = found.length > 0 && !over;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-1">
        <div
          className="h-24 flex-1 rounded-md"
          style={{ backgroundColor: puzzle.color }}
          aria-label="Target color"
        />
        {showAverage && (
          <div
            className="w-24 rounded-md"
            style={{
              backgroundColor: mix(found.map((i) => puzzle.tiles[i] ?? '')),
            }}
            aria-label="Average of the colors found so far"
          />
        )}
      </div>

      <div className="grid grid-cols-4 gap-2">
        {puzzle.tiles.map((color, i) => (
          <Tile
            key={i}
            color={color}
            hollow={found.includes(i) || answer.includes(i)}
            round={chosen.includes(i)}
            shrunk={highlighted.length > 0 && !highlighted.includes(i)}
            label={`Color ${i + 1}${selected.includes(i) ? ', selected' : ''}`}
            onClick={over ? undefined : () => onToggle(i)}
          />
        ))}
      </div>
    </div>
  );
};
