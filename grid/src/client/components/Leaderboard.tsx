import { useEffect, useState } from 'react';
import type { LeaderboardResponse } from '../../shared/api';
import { api } from '../lib/api';
import { cx } from '../lib/cx';

export const Leaderboard = ({ refreshKey }: { refreshKey: number }) => {
  const [data, setData] = useState<LeaderboardResponse>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .leaderboard()
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err: unknown) => {
        console.error('Failed to load leaderboard', err);
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  if (failed) return null;
  if (!data) {
    return <div className="text-sm font-light">Loading leaderboard…</div>;
  }

  const meInTop =
    data.me && data.entries.some((e) => e.username === data.me?.username);

  return (
    <div className="flex flex-col gap-2 rounded-lg border-2 border-bourbon-800 dark:border-serria-700 p-3">
      <div className="flex items-baseline justify-between">
        <div className="text-lg">Leaderboard</div>
        <div className="text-xs font-light">
          {data.total} {data.total === 1 ? 'player' : 'players'}
        </div>
      </div>
      <ol className="flex flex-col gap-1 text-sm">
        {data.entries.map((e) => (
          <li
            key={e.username}
            className={cx(
              'flex justify-between rounded px-1',
              e.username === data.me?.username &&
                'bg-serria-200 dark:bg-serria-800'
            )}
          >
            <span>
              {e.rank}. u/{e.username}
            </span>
            <span>{e.score}</span>
          </li>
        ))}
        {data.me && !meInTop && (
          <>
            <li className="text-center font-light">…</li>
            <li className="flex justify-between rounded bg-serria-200 dark:bg-serria-800 px-1">
              <span>
                {data.me.rank}. u/{data.me.username}
              </span>
              <span>{data.me.score}</span>
            </li>
          </>
        )}
      </ol>
    </div>
  );
};
