import { ALLOWED_GUESSES, INGREDIENT_COUNT } from '../../shared/puzzle';
import { CloseIcon } from './Icons';
import { Tile } from './Tile';

/** woodsmoke-600: a neutral color for the legend tiles. */
const LEGEND_COLOR = '#397281';

const LEGEND = [
  { label: 'Selected', props: {} },
  { label: 'Unselected', props: { shrunk: true } },
  { label: 'Correct', props: { hollow: true } },
  { label: 'Chosen', props: { round: true } },
];

export const InfoDialog = ({ onClose }: { onClose: () => void }) => (
  <div className="fixed inset-0 z-30 flex items-center justify-center p-4">
    <div className="absolute inset-0 bg-black/70" onClick={onClose} />
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-title"
      className="relative flex max-h-full w-full max-w-md flex-col gap-4 overflow-y-auto rounded-lg bg-woodsmoke-50 p-6 dark:bg-woodsmoke-900"
    >
      <div className="flex items-center justify-between">
        <h2 id="info-title" className="text-3xl">
          Splotch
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
        <h3 className="text-xl">What is Splotch?</h3>
        <p className="font-light">
          A daily puzzle where you find the {INGREDIENT_COUNT} colors that
          average out to the big color at the top. A new puzzle is posted every
          day at 12:00 AM Eastern.
        </p>
      </section>
      <section>
        <h3 className="text-xl">Tiles</h3>
        <p className="font-light">
          Select {INGREDIENT_COUNT} tiles and submit. Any that are right become
          hollow and stay selected. Swap out the rest and keep going until all{' '}
          {INGREDIENT_COUNT} are hollow. You have {ALLOWED_GUESSES} guesses.
        </p>
        <div className="mt-2 grid grid-cols-4 gap-2 font-light">
          {LEGEND.map(({ label, props }) => (
            <div key={label} className="flex flex-col items-center gap-1">
              <Tile color={LEGEND_COLOR} {...props} />
              <span className="text-xs">{label}</span>
            </div>
          ))}
        </div>
      </section>
      <section>
        <h3 className="text-xl">Guesses</h3>
        <p className="font-light">
          Each guess adds a pip: green if all {INGREDIENT_COUNT} were right,
          yellow if some were, red if none were.
        </p>
      </section>
      <button
        type="button"
        className="cursor-pointer rounded-md bg-dove-900 p-2 text-woodsmoke-50 dark:bg-dove-100 dark:text-woodsmoke-950"
        onClick={onClose}
      >
        Play
      </button>
    </div>
  </div>
);
