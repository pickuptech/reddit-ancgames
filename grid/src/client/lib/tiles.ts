export type TileKind = 'start' | 'end' | 'block' | 'path' | 'empty';

export const tileStyles: Record<TileKind, string> = {
  start:
    'bg-mallard-400 border-mallard-800 dark:bg-mallard-600 dark:border-mallard-800',
  end: 'bg-bourbon-500 border-bourbon-800 dark:border-bourbon-950',
  block: 'bg-taupe-600 border-taupe-900 dark:border-taupe-950',
  path: 'bg-serria-400 border-serria-800 dark:bg-serria-700 dark:border-serria-900',
  empty:
    'bg-serria-300 border-serria-600 dark:bg-serria-900 dark:border-serria-950',
};
