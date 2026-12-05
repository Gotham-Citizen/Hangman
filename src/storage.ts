import type { Difficulty } from "./constants";
import type { WordEntry } from "./words";

export interface GameState {
  difficulty: Difficulty;
  currentWordData: WordEntry;
  guessedLetters: string[];
  hintUsed: boolean;
  winStreak: number;
  bestStreak: number;
  unlockedDifficulties: Difficulty[];
}

export function loadGameState(): Partial<GameState> | null {
  try {
    const saved = localStorage.getItem("hangmanGameState");
    if (saved) return JSON.parse(saved) as Partial<GameState>;
  } catch (e) {
    console.warn("Failed to load game state:", e);
  }
  return null;
}

export function saveGameState(state: GameState): void {
  try {
    localStorage.setItem("hangmanGameState", JSON.stringify(state));
  } catch (e) {
    console.warn("Failed to save game state:", e);
  }
}
