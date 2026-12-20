import { describe, it, expect, vi } from "vitest";
import { loadGameState, saveGameState, type GameState } from "../storage";

const state: GameState = {
  difficulty: "easy",
  currentWordData: { word: "apple", category: "category_food" },
  guessedLetters: ["a", "p"],
  hintUsed: true,
  winStreak: 2,
  bestStreak: 4,
  unlockedDifficulties: ["easy", "medium"],
};

describe("game state storage", () => {
  it("saves and loads the game state", () => {
    saveGameState(state);
    expect(loadGameState()).toEqual(state);
  });

  it("returns null when nothing is saved", () => {
    expect(loadGameState()).toBeNull();
  });

  it("returns null and warns when saved data is corrupt", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    localStorage.setItem("hangmanGameState", "{not json");
    expect(loadGameState()).toBeNull();
    expect(warn).toHaveBeenCalled();
  });

  it("returns null and warns when saved data has an invalid shape", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    localStorage.setItem("hangmanGameState", JSON.stringify({ ...state, guessedLetters: "a" }));
    expect(loadGameState()).toBeNull();
    expect(warn).toHaveBeenCalled();
    localStorage.setItem("hangmanGameState", JSON.stringify({ ...state, currentWordData: {} }));
    expect(loadGameState()).toBeNull();
  });

  it("returns null for every invalid state shape", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const invalidStates: unknown[] = [
      null,
      "not an object",
      [],
      { ...state, difficulty: "impossible" },
      { ...state, difficulty: 5 },
      { ...state, currentWordData: "apple" },
      { ...state, currentWordData: { word: 5, category: "category_food" } },
      { ...state, currentWordData: { word: "apple", category: 5 } },
      { ...state, currentWordData: { word: "zzzzz", category: "category_food" } },
      { ...state, guessedLetters: "a" },
      { ...state, guessedLetters: [1] },
      { ...state, guessedLetters: ["A"] },
      { ...state, hintUsed: "yes" },
      { ...state, winStreak: -1 },
      { ...state, winStreak: 1.5 },
      { ...state, bestStreak: "2" },
      { ...state, unlockedDifficulties: "easy" },
      { ...state, unlockedDifficulties: ["easy", "impossible"] },
      { ...state, unlockedDifficulties: ["medium"] },
    ];

    for (const invalid of invalidStates) {
      localStorage.setItem("hangmanGameState", JSON.stringify(invalid));
      expect(loadGameState()).toBeNull();
    }
  });

  it("warns when saving fails", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota exceeded");
    });
    saveGameState(state);
    expect(warn).toHaveBeenCalled();
  });
});
