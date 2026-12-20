import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";
import { loadGameState } from "../storage";
import type { WordEntry } from "../words";

const { getRandomWordMock, confettiMock } = vi.hoisted(() => ({
  getRandomWordMock: vi.fn<(difficulty?: string, excludeWord?: string) => WordEntry>(
    () => ({ word: "apple", category: "category_food" })
  ),
  confettiMock: vi.fn(),
}));

vi.mock("../utils", () => ({
  getRandomWord: getRandomWordMock,
}));

vi.mock("react-confetti", () => ({
  default: (props: unknown) => {
    confettiMock(props);
    return null;
  },
}));

const originalMatchMedia = window.matchMedia;

afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

function mockReducedMotion(matches: boolean) {
  const listeners: Array<() => void> = [];
  const media = {
    matches,
    media: "(prefers-reduced-motion: reduce)",
    addEventListener: (_event: string, callback: () => void) => {
      listeners.push(callback);
    },
    removeEventListener: () => {},
  };
  window.matchMedia = (() => media) as unknown as typeof window.matchMedia;
  return { media, listeners };
}

const baseState = {
  difficulty: "easy",
  currentWordData: { word: "apple", category: "category_food" },
  guessedLetters: [] as string[],
  hintUsed: false,
  winStreak: 0,
  bestStreak: 0,
  unlockedDifficulties: ["easy"] as string[],
};

function saveState(overrides: Partial<typeof baseState>) {
  localStorage.setItem("hangmanGameState", JSON.stringify({ ...baseState, ...overrides }));
}

describe("App", () => {
  it("renders the initial game screen", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: "Assembly: Endgame" })).toBeInTheDocument();
    expect(screen.getAllByText("You have 8 attempts").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Hint" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Easy" })).toHaveAttribute("aria-current", "true");
  });

  it("wins when all letters are guessed", async () => {
    render(<App />);
    for (const letter of ["A", "P", "L", "E"]) {
      await userEvent.click(screen.getByRole("button", { name: letter }));
    }
    expect(screen.getByRole("heading", { name: "You win!" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "New Game" })).toBeInTheDocument();
    expect(screen.getByText("Best streak: 1 win")).toBeInTheDocument();
  });

  it("loses after 8 wrong guesses and shows the word", async () => {
    render(<App />);
    for (const letter of ["B", "C", "D", "F", "G", "H", "I", "J"]) {
      await userEvent.click(screen.getByRole("button", { name: letter }));
    }
    expect(screen.getByRole("heading", { name: "You lose!" })).toBeInTheDocument();
    expect(screen.getByText(/The word was: A P P L E/)).toBeInTheDocument();
  });

  it("accepts guesses from the physical keyboard", () => {
    render(<App />);
    fireEvent.keyDown(document, { key: "a" });
    fireEvent.keyDown(document, { key: "a" });
    expect(screen.getByRole("button", { name: "A — correct" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getAllByText(/You guessed right! Letter a is in/)).toHaveLength(1);
  });

  it("ignores modified, composing and non-letter keys", () => {
    render(<App />);
    fireEvent.keyDown(document, { key: "a", ctrlKey: true });
    fireEvent.keyDown(document, { key: "a", metaKey: true });
    fireEvent.keyDown(document, { key: "a", altKey: true });
    fireEvent.keyDown(document, { key: "a", isComposing: true });
    fireEvent.keyDown(document, { key: "1" });
    expect(screen.getByRole("button", { name: "A" })).not.toHaveAttribute("aria-disabled");
    expect(screen.getAllByText("You have 8 attempts").length).toBeGreaterThan(0);
  });

  it("ignores physical keyboard guesses while a modal is open", async () => {
    saveState({ guessedLetters: ["a", "p", "l"], winStreak: 1, bestStreak: 1 });
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "E" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "x" });
    expect(screen.getByRole("button", { name: "X" })).not.toHaveAttribute("aria-disabled");
  });

  it("ignores physical keyboard guesses while the level up modal is open", async () => {
    saveState({ guessedLetters: ["a", "p", "l"], winStreak: 2, bestStreak: 2 });
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "E" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "x" });
    expect(screen.getByRole("button", { name: "X" })).not.toHaveAttribute("aria-disabled");
  });

  it("ignores physical keyboard guesses after game over", async () => {
    render(<App />);
    for (const letter of ["B", "C", "D", "F", "G", "H", "I", "J"]) {
      await userEvent.click(screen.getByRole("button", { name: letter }));
    }
    fireEvent.keyDown(document, { key: "z" });
    expect(screen.getByRole("button", { name: "Z" })).not.toHaveClass("wrong-letter");
  });

  it("shows the category hint once requested", async () => {
    render(<App />);
    const hint = screen.getByRole("button", { name: "Hint" });
    hint.focus();
    await userEvent.click(hint);
    const message = screen.getByText("Category: food");
    expect(message).toBeInTheDocument();
    expect(message).toHaveFocus();
  });

  it("starts a new game after game over", async () => {
    render(<App />);
    for (const letter of ["A", "P", "L", "E"]) {
      await userEvent.click(screen.getByRole("button", { name: letter }));
    }
    expect(screen.getByRole("button", { name: "New Game" })).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "New Game" }));
    expect(screen.getByRole("region", { name: "Current word:" })).toHaveFocus();
    expect(screen.getByText("You have 8 attempts")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "A" })).toBeEnabled();
    expect(getRandomWordMock).toHaveBeenLastCalledWith("easy", "apple");
  });

  it("saves state to localStorage", async () => {
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "A" }));
    const saved = loadGameState();
    expect(saved?.guessedLetters).toEqual(["a"]);
    expect(saved?.currentWordData?.word).toBe("apple");
  });

  it("restores saved state", () => {
    saveState({ guessedLetters: ["a", "b"], hintUsed: true, winStreak: 1, bestStreak: 3 });
    render(<App />);
    expect(screen.getByRole("button", { name: "A — correct" })).toHaveClass("right-letter");
    expect(screen.getByRole("button", { name: "B — wrong" })).toHaveClass("wrong-letter");
    expect(screen.getByText("Category: food")).toBeInTheDocument();
  });

  it("shows win progress after the second consecutive win", async () => {
    saveState({ guessedLetters: ["a", "p", "l"], winStreak: 1, bestStreak: 1 });
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "E" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("You're 1 game away from unlocking Medium");
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("offers to level up after the third consecutive win", async () => {
    saveState({ guessedLetters: ["a", "p", "l"], winStreak: 2, bestStreak: 2 });
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "E" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("You won 3 times in a row! Want to try Medium?");

    await userEvent.click(screen.getByRole("button", { name: "Yes" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Medium" })).toHaveAttribute("aria-current", "true");
    expect(getRandomWordMock).toHaveBeenLastCalledWith("medium");
  });

  it("keeps the current difficulty when the level up prompt is dismissed", async () => {
    saveState({ guessedLetters: ["a", "p", "l"], winStreak: 2, bestStreak: 2 });
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "E" }));
    await userEvent.click(screen.getByRole("button", { name: "No thanks" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Easy" })).toHaveAttribute("aria-current", "true");
  });

  it("renders win confetti when motion is allowed and reacts to preference changes", async () => {
    const { media, listeners } = mockReducedMotion(false);
    const { container } = render(<App />);
    for (const letter of ["A", "P", "L", "E"]) {
      await userEvent.click(screen.getByRole("button", { name: letter }));
    }
    expect(container.querySelector(".confetti-layer")).not.toBeNull();
    expect(listeners.length).toBeGreaterThan(0);

    media.matches = true;
    act(() => {
      for (const listener of listeners) listener();
    });
    expect(container.querySelector(".confetti-layer")).toBeNull();
  });

  it("draws the sad confetti shape for a loss when motion is allowed", async () => {
    mockReducedMotion(false);
    confettiMock.mockClear();
    render(<App />);
    for (const letter of ["B", "C", "D", "F", "G", "H", "I", "J"]) {
      await userEvent.click(screen.getByRole("button", { name: letter }));
    }
    const props = confettiMock.mock.calls.at(-1)?.[0] as {
      drawShape?: (ctx: { font: string; fillText: (...args: unknown[]) => void }) => void;
    };
    expect(props.drawShape).toBeTypeOf("function");
    const ctx = { font: "", fillText: vi.fn() };
    props.drawShape?.(ctx);
    expect(ctx.font).toBe("20px serif");
    expect(ctx.fillText).toHaveBeenCalledWith("😢", 0, 0);
  });

  it("hides the level up prompt when the next level is already unlocked", async () => {
    saveState({ guessedLetters: ["a", "p", "l"], winStreak: 2, bestStreak: 2, unlockedDifficulties: ["easy", "medium"] });
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "E" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(loadGameState()?.winStreak).toBe(3);
  });

  it("shows no prompt on an expert win streak of two", async () => {
    saveState({ difficulty: "expert", unlockedDifficulties: ["expert"], guessedLetters: ["a", "p", "l"], winStreak: 1, bestStreak: 1 });
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "E" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(loadGameState()?.winStreak).toBe(2);
  });

  it("shows no prompt on an expert win streak of three", async () => {
    saveState({ difficulty: "expert", unlockedDifficulties: ["expert"], guessedLetters: ["a", "p", "l"], winStreak: 2, bestStreak: 2 });
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "E" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(loadGameState()?.winStreak).toBe(3);
  });

  it("keeps the win streak when the current difficulty is clicked again", async () => {
    saveState({ guessedLetters: ["a"], winStreak: 2, bestStreak: 2 });
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "Easy" }));
    expect(loadGameState()?.winStreak).toBe(2);
    expect(getRandomWordMock).toHaveBeenLastCalledWith("easy");
  });

  it("switches difficulty when an unlocked level is clicked", async () => {
    saveState({ difficulty: "medium", guessedLetters: ["a"], winStreak: 2, bestStreak: 2, unlockedDifficulties: ["easy", "medium"] });
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "Easy" }));
    expect(screen.getByRole("button", { name: "Easy" })).toHaveAttribute("aria-current", "true");
    expect(screen.getByRole("button", { name: "A" })).toBeEnabled();
    expect(getRandomWordMock).toHaveBeenLastCalledWith("easy");
    expect(loadGameState()?.winStreak).toBe(0);
  });
});
