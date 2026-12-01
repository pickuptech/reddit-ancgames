import { cx } from '../lib/cx';

type Props = {
  color: string;
  /** Found ingredient: drawn as an outline. */
  hollow?: boolean;
  /** Submitted in an earlier guess: drawn as a circle. */
  round?: boolean;
  /** Something else is selected and this tile isn't: drawn smaller. */
  shrunk?: boolean;
  label?: string;
  onClick?: (() => void) | undefined;
};

export const Tile = ({
  color,
  hollow = false,
  round = false,
  shrunk = false,
  label,
  onClick,
}: Props) => {
  const className = cx(
    'aspect-square w-full border-8 transition-transform duration-150',
    round ? 'rounded-full' : 'rounded-md',
    shrunk && 'scale-65'
  );
  const style = {
    backgroundColor: hollow ? 'transparent' : color,
    borderColor: hollow ? color : 'transparent',
  };

  if (!onClick) return <div className={className} style={style} />;

  return (
    <button
      type="button"
      aria-label={label}
      className={cx(className, 'cursor-pointer disabled:cursor-default')}
      style={style}
      onClick={onClick}
    />
  );
};
