import { cx } from '../lib/cx';
import { tileStyles, type TileKind } from '../lib/tiles';
import { CloseIcon } from './Icons';

const LEGEND: { kind: TileKind; label: string }[] = [
  { kind: 'start', label: 'Start' },
  { kind: 'end', label: 'End' },
  { kind: 'path', label: 'Path' },
  { kind: 'empty', label: 'Grid' },
  { kind: 'block', label: 'Block' },
];

export const InfoDialog = ({ onClose }: { onClose: () => void }) => (
  <div className="fixed inset-0 z-30 flex items-center justify-center p-4">
    <div className="absolute inset-0 bg-black/70" onClick={onClose} />
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-title"
      className="relative flex max-h-full w-full max-w-md flex-col gap-4 overflow-y-auto rounded-lg bg-chilean-50 p-6 dark:bg-serria-900"
    >
      <div className="flex items-center justify-between">
        <h2 id="info-title" className="text-3xl">
          Grid
        </h2>
        <button
          type="button"
          aria-label="Close"
          className="cursor-pointer"
          onClick={onClose}
        >
          <CloseIcon />
        </button>
      </div>
      <section>
        <h3 className="text-xl">What is Grid?</h3>
        <p className="font-light">
          A daily puzzle where you connect the start tile to the end tile. A new
          board is posted every day at 12:00 AM Eastern.
        </p>
      </section>
      <section>
        <h3 className="text-xl">Rules</h3>
        <ol className="list-inside list-decimal font-light">
          <li>Start at the start tile</li>
          <li>Each next tile must be next to the current one (no diagonals)</li>
          <li>Blocked tiles block your path</li>
          <li>You must make it to the end tile</li>
          <li>Your score is how many tiles your path uses. Higher is better</li>
        </ol>
        <p className="mt-2 font-light">
          Tap or drag to draw. Tap a tile on your path to back up to it.
        </p>
      </section>
      <section>
        <h3 className="text-xl">Tiles</h3>
        <div className="mt-1 flex gap-2 font-light">
          {LEGEND.map(({ kind, label }) => (
            <div key={kind} className="flex flex-1 flex-col items-center gap-1">
              <div
                className={cx(
                  'aspect-square w-full max-w-12 rounded-sm border',
                  tileStyles[kind]
                )}
              />
              <span className="text-xs">{label}</span>
            </div>
          ))}
        </div>
      </section>
      <button
        type="button"
        className="cursor-pointer rounded-md bg-bourbon-800 p-2 text-serria-50 dark:bg-bourbon-900 dark:text-bourbon-200"
        onClick={onClose}
      >
        Play
      </button>
    </div>
  </div>
);
