/** Puzzles roll over at midnight in New York. */
export const PUZZLE_TIME_ZONE = 'America/New_York';

/** Calendar date in the puzzle time zone, as YYYY-MM-DD. */
export const getPuzzleDateKey = (now: Date = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: PUZZLE_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);

/** Milliseconds until the next midnight in the puzzle time zone. */
export const getMsUntilNextPuzzle = (now: Date = new Date()): number => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: PUZZLE_TIME_ZONE,
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(now);
  const part = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  const secondsToday =
    part('hour') * 3600 + part('minute') * 60 + part('second');
  return (86400 - secondsToday) * 1000 - now.getMilliseconds();
};

export const formatDuration = (ms: number): string => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
};
