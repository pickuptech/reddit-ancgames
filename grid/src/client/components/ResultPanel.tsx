import { showShareSheet, showToast } from '@devvit/web/client';
import { formatResult } from '../../shared/result';
import { useCountdown } from '../hooks/useCountdown';
import type { GridData, RunResult } from '../hooks/useGrid';
import { CommentIcon, ResetIcon, ShareIcon } from './Icons';
import { Leaderboard } from './Leaderboard';

const button =
  'flex w-full items-center justify-center gap-2 rounded-md p-2 cursor-pointer disabled:cursor-default disabled:opacity-60';

type Props = {
  data: GridData;
  result: RunResult;
  onReset: () => void;
  onComment: () => Promise<void>;
};

export const ResultPanel = ({ data, result, onReset, onComment }: Props) => {
  const countdown = useCountdown();
  const best = data.best ?? result.score;

  const share = async () => {
    const text = formatResult(data.puzzleNumber, best);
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
        {result.improved ? (
          <span className="text-mallard-700 dark:text-mallard-200">
            New best: {result.score}!
          </span>
        ) : (
          <span>
            Scored {result.score} · your best is {best}
          </span>
        )}
        <div className="text-sm font-light">
          Next board in <span className="tabular-nums">{countdown}</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          className={`${button} bg-mallard-600 text-serria-50 dark:bg-mallard-800 dark:text-serria-200`}
          onClick={() => void share()}
        >
          <ShareIcon />
          Share
        </button>
        <button
          type="button"
          className={`${button} bg-bourbon-800 text-serria-50 dark:bg-bourbon-900 dark:text-bourbon-200`}
          onClick={onReset}
        >
          <ResetIcon />
          Try again
        </button>
        <button
          type="button"
          className={`${button} col-span-2 bg-serria-900 text-serria-50 dark:bg-serria-700`}
          disabled={data.commented}
          onClick={() => void onComment()}
        >
          <CommentIcon />
          {data.commented ? 'Score posted' : 'Post best score as comment'}
        </button>
      </div>
      <Leaderboard refreshKey={best} />
    </div>
  );
};
