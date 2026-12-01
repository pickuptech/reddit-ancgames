/** Spoiler-free summary of a result, used for comments and the share sheet. */
export const formatResult = (puzzleNumber: number, score: number): string =>
  `Grid #${puzzleNumber}: I connected ${score} tiles. Can you beat it?`;
