import { describe, it, expect } from "vitest";
import { getRandomWord } from "../utils";
import type { Difficulty } from "../constants";

describe("getRandomWord", () => {
  it("returns a word of the expected length for each difficulty", () => {
    const expected: Record<string, number[]> = {
      easy: [5],
      medium: [6],
      hard: [7],
      expert: [8, 9],
    };

    for (const [difficulty, lengths] of Object.entries(expected)) {
      for (let i = 0; i < 20; i++) {
        const entry = getRandomWord(difficulty as Difficulty);
        expect(lengths).toContain(entry.word.length);
        expect(entry.category).toBeTruthy();
      }
    }
  });

  it("defaults to easy when no difficulty is given", () => {
    const entry = getRandomWord();
    expect(entry.word).toHaveLength(5);
  });

  it("avoids the excluded word when another word is available", () => {
    const first = getRandomWord("easy");
    for (let i = 0; i < 30; i++) {
      expect(getRandomWord("easy", first.word).word).not.toBe(first.word);
    }
  });
});
