import { useEffect, useState } from 'react';
import type { LeaderboardEntry, LeaderboardResponse } from '../../shared/api';
import { api } from '../lib/api';
import { cx } from '../lib/cx';

const Row = ({ entry, me }: { entry: LeaderboardEntry; me: boolean }) => (
  <li
    className={cx(
      'flex justify-between rounded px-1',
      me && 'bg-woodsmoke-200 dark:bg-woodsmoke-800'
    )}
  >
    <span>
      {entry.rank}. u/{entry.username}
    </span>
    <span>
      {entry.guesses} {entry.guesses === 1 ? 'guess' : 'guesses'}
    </span>
  </li>
);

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
    <div className="flex flex-col gap-2 rounded-lg border-2 border-woodsmoke-700 p-3 dark:border-woodsmoke-600">
      <div className="flex items-baseline justify-between">
        <div className="text-lg">Leaderboard</div>
        <div className="text-xs font-light">
          {data.total} {data.total === 1 ? 'solver' : 'solvers'}
        </div>
      </div>
      {data.entries.length === 0 ? (
        <div className="text-sm font-light">Nobody has solved it yet.</div>
      ) : (
        <ol className="flex flex-col gap-1 text-sm">
          {data.entries.map((e) => (
            <Row
              key={e.username}
              entry={e}
              me={e.username === data.me?.username}
            />
          ))}
          {data.me && !meInTop && (
            <>
              <li className="text-center font-light">…</li>
              <Row entry={data.me} me />
            </>
          )}
        </ol>
      )}
    </div>
  );
};
