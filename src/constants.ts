export const difficultyOrder = ["easy", "medium", "hard", "expert"] as const;

export type Difficulty = (typeof difficultyOrder)[number];

export const WINS_NEEDED = 3;
export const ALPHABET: string = "abcdefghijklmnopqrstuvwxyz";
