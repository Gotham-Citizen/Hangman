export const difficultyOrder = ["easy", "medium", "hard", "expert"] as const;

export type Difficulty = (typeof difficultyOrder)[number];

export function getNextDifficulty(level: Difficulty): Difficulty | undefined {
  return difficultyOrder[difficultyOrder.indexOf(level) + 1];
}

export const WINS_NEEDED = 3;
export const ALPHABET: string = "abcdefghijklmnopqrstuvwxyz";
