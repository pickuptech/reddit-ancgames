import { showShareSheet, showToast } from '@devvit/web/client';
import { formatResult } from '../../shared/result';
import { useCountdown } from '../hooks/useCountdown';
import type { SplotchData } from '../hooks/useSplotch';
import { cx } from '../lib/cx';
import { CommentIcon, ShareIcon } from './Icons';
import { Leaderboard } from './Leaderboard';

const button =
  'flex w-full items-center justify-center gap-2 rounded-md p-3 cursor-pointer disabled:cursor-default disabled:opacity-60';

type Props = {
  data: SplotchData;
  onComment: () => Promise<void>;
};

export const ResultPanel = ({ data, onComment }: Props) => {
  const countdown = useCountdown();
  const { game } = data;
  const won = game.status === 'won';

  const share = async () => {
    const text = formatResult(data.puzzleNumber, game);
    try {
      await showShareSheet({ text });
    } catch {
      await navigator.clipboard.writeText(text);
      showToast('Result copied to clipboard');
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="text-center">
        {won ? (
          <span className="text-killarney-700 dark:text-killarney-200">
            Solved in {game.guesses.length}{' '}
            {game.guesses.length === 1 ? 'guess' : 'guesses'}!
          </span>
        ) : (
          <span>Out of guesses. The ingredients are outlined above.</span>
        )}
        <div className="text-sm font-light">
          Next puzzle in <span className="tabular-nums">{countdown}</span>
        </div>
      </div>
      <button
        type="button"
        className={cx(
          button,
          'text-woodsmoke-50 dark:text-woodsmoke-950',
          won
            ? 'bg-killarney-700 dark:bg-killarney-500'
            : 'bg-thorns-700 dark:bg-thorns-500'
        )}
        onClick={() => void share()}
      >
        <ShareIcon />
        Share
      </button>
      <button
        type="button"
        className={cx(
          button,
          'bg-dove-900 text-woodsmoke-50 dark:bg-dove-100 dark:text-woodsmoke-950'
        )}
        disabled={data.commented}
        onClick={() => void onComment()}
      >
        <CommentIcon />
        {data.commented ? 'Result posted' : 'Post result as comment'}
      </button>
      <Leaderboard refreshKey={data.stats.solved} />
    </div>
  );
};
