import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";
import type { WordEntry } from "../words";

const { calls } = vi.hoisted(() => ({ calls: { count: 0 } }));

vi.mock("../utils", () => ({
  getRandomWord: (): WordEntry => ({ word: "apple", category: "category_food" }),
}));

vi.mock("../constants", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../constants")>();
  return {
    ...actual,
    getNextDifficulty: () => {
      calls.count += 1;
      return calls.count <= 3 ? "medium" : undefined;
    },
  };
});

describe("App level up without a next level", () => {
  it("keeps the current difficulty when accepting has no next level", async () => {
    localStorage.setItem("hangmanGameState", JSON.stringify({
      difficulty: "easy",
      currentWordData: { word: "apple", category: "category_food" },
      guessedLetters: ["a", "p", "l"],
      hintUsed: false,
      winStreak: 2,
      bestStreak: 2,
      unlockedDifficulties: ["easy"],
    }));
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "E" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Yes" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Easy" })).toHaveAttribute("aria-current", "true");
  });
});
