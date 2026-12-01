import { useRef } from 'react';
import { COLS, TILE_COUNT, type Puzzle } from '../../shared/puzzle';
import { cx } from '../lib/cx';
import { tileStyles, type TileKind } from '../lib/tiles';

type Side = 'top' | 'bottom' | 'left' | 'right';

const sideToward = (from: number, to: number): Side | undefined => {
  if (to === from - COLS) return 'top';
  if (to === from + COLS) return 'bottom';
  if (to === from - 1) return 'left';
  if (to === from + 1) return 'right';
  return undefined;
};

/** Connector bars reach past the tile edge by half the grid gap (gap-1 = 4px). */
const connectorStyles: Record<Side, string> = {
  top: 'left-1/2 -translate-x-1/2 -top-[2px] h-[calc(50%+2px)] w-2',
  bottom: 'left-1/2 -translate-x-1/2 -bottom-[2px] h-[calc(50%+2px)] w-2',
  left: 'top-1/2 -translate-y-1/2 -left-[2px] w-[calc(50%+2px)] h-2',
  right: 'top-1/2 -translate-y-1/2 -right-[2px] w-[calc(50%+2px)] h-2',
};

type Props = {
  puzzle: Puzzle;
  path: number[];
  disabled: boolean;
  onSelect: (index: number) => void;
};

const tileIndexAt = (x: number, y: number): number | undefined => {
  const el = document.elementFromPoint(x, y);
  const attr = el?.closest<HTMLElement>('[data-tile]')?.dataset.tile;
  return attr === undefined ? undefined : Number(attr);
};

export const Board = ({ puzzle, path, disabled, onSelect }: Props) => {
  const dragging = useRef(false);
  const lastVisited = useRef<number | undefined>(undefined);
  const blocks = new Set(puzzle.blocks);

  const kindOf = (i: number): TileKind => {
    if (i === puzzle.start) return 'start';
    if (i === puzzle.end) return 'end';
    if (blocks.has(i)) return 'block';
    if (path.includes(i)) return 'path';
    return 'empty';
  };

  const connections = (i: number): Side[] => {
    const at = path.indexOf(i);
    if (at === -1) return [];
    return [path[at - 1], path[at + 1]]
      .map((n) => (n === undefined ? undefined : sideToward(i, n)))
      .filter((s): s is Side => s !== undefined);
  };

  /**
   * A tap can trim the path back to any tile on it. While dragging, crossing
   * an older part of the path is ignored; only the previous tile (stepping
   * back) or a new tile counts.
   */
  const visit = (index: number | undefined, fromDrag: boolean) => {
    if (index === undefined || index === lastVisited.current) return;
    lastVisited.current = index;
    const previous = path[path.length - 2];
    if (fromDrag && path.includes(index) && index !== previous) return;
    onSelect(index);
  };

  const stopDrag = () => {
    dragging.current = false;
    lastVisited.current = undefined;
  };

  const head = path[path.length - 1];

  return (
    <div
      className={cx(
        'grid w-full touch-none gap-1 rounded-sm border p-3',
        'border-bourbon-800 bg-serria-200 dark:border-serria-900 dark:bg-serria-800',
        disabled && 'pointer-events-none'
      )}
      style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
      onPointerDown={(e) => {
        dragging.current = true;
        lastVisited.current = undefined;
        e.currentTarget.setPointerCapture(e.pointerId);
        visit(tileIndexAt(e.clientX, e.clientY), false);
      }}
      onPointerMove={(e) => {
        if (dragging.current) visit(tileIndexAt(e.clientX, e.clientY), true);
      }}
      onPointerUp={stopDrag}
      onPointerCancel={stopDrag}
    >
      {Array.from({ length: TILE_COUNT }, (_, i) => {
        const kind = kindOf(i);
        return (
          <div
            key={i}
            data-tile={i}
            aria-label={kind}
            className={cx(
              'relative aspect-square rounded-sm border',
              tileStyles[kind]
            )}
          >
            {connections(i).map((side) => (
              <span
                key={side}
                className={cx(
                  'pointer-events-none absolute z-10 rounded-full bg-serria-800 dark:bg-serria-300',
                  connectorStyles[side]
                )}
              />
            ))}
            {i === head && path.length > 1 && (
              <span className="pointer-events-none absolute inset-0 z-20 m-auto h-3 w-3 rounded-full bg-serria-950 dark:bg-serria-100" />
            )}
          </div>
        );
      })}
    </div>
  );
};
