import { describe, it, expect, vi } from "vitest";
import type { Difficulty } from "../constants";

vi.mock("../words", () => ({
  words: [{ word: "apple", category: "category_food" }],
}));

import { getRandomWord } from "../utils";

describe("getRandomWord edge cases", () => {
  it("falls back to 5-letter words for an unknown difficulty", () => {
    expect(getRandomWord("unknown" as Difficulty).word).toBe("apple");
  });

  it("keeps the word when it is the only one in the pool", () => {
    expect(getRandomWord("easy", "apple").word).toBe("apple");
  });

  it("returns undefined when the difficulty has no matching words", () => {
    expect(getRandomWord("medium")).toBeUndefined();
  });
});
