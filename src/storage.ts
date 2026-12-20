import { difficultyOrder, type Difficulty } from "./constants";
import { words, type WordEntry } from "./words";

export interface GameState {
  difficulty: Difficulty;
  currentWordData: WordEntry;
  guessedLetters: string[];
  hintUsed: boolean;
  winStreak: number;
  bestStreak: number;
  unlockedDifficulties: Difficulty[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isDifficulty(value: unknown): value is Difficulty {
  return typeof value === "string" && (difficultyOrder as readonly string[]).includes(value);
}

function isDifficultyArray(value: unknown): value is Difficulty[] {
  return Array.isArray(value) && value.every(isDifficulty);
}

function isLetterArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(l => typeof l === "string" && /^[a-z]$/.test(l));
}

function isNonNegativeInt(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function isKnownWordEntry(value: unknown): value is WordEntry {
  if (!isRecord(value) || typeof value.word !== "string" || typeof value.category !== "string") return false;
  return words.some(w => w.word === value.word && w.category === value.category);
}

function validateGameState(value: unknown): GameState | null {
  if (!isRecord(value)) return null;

  const { difficulty, currentWordData, guessedLetters, hintUsed, winStreak, bestStreak, unlockedDifficulties } = value;

  if (!isDifficulty(difficulty)) return null;
  if (!isKnownWordEntry(currentWordData)) return null;
  if (!isLetterArray(guessedLetters)) return null;
  if (typeof hintUsed !== "boolean") return null;
  if (!isNonNegativeInt(winStreak) || !isNonNegativeInt(bestStreak)) return null;
  if (!isDifficultyArray(unlockedDifficulties)) return null;
  if (!unlockedDifficulties.includes(difficulty)) return null;

  return {
    difficulty,
    currentWordData,
    guessedLetters,
    hintUsed,
    winStreak,
    bestStreak,
    unlockedDifficulties,
  };
}

export function loadGameState(): GameState | null {
  try {
    const saved = localStorage.getItem("hangmanGameState");
    if (saved) {
      const validated = validateGameState(JSON.parse(saved));
      if (validated) return validated;
      console.warn("Ignoring invalid saved game state.");
    }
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
