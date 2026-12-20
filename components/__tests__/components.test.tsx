import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import WordDisplay from "../WordDisplay";
import Keyboard from "../Keyboard";
import DifficultySelector from "../DifficultySelector";
import GameStatus from "../GameStatus";
import Chip from "../Chip";
import LevelUpModal from "../LevelUpModal";
import WinProgressModal from "../WinProgressModal";
import { ALPHABET } from "../../src/constants";

describe("WordDisplay", () => {
  it("shows guessed letters and blanks for the rest", () => {
    const { container } = render(
      <WordDisplay currentWord="apple" guessedLetters={["a", "p"]} isGameOver={false} />
    );
    const letters = [...container.querySelectorAll(".current-letter")].map(el => el.textContent);
    expect(letters).toEqual(["A", "P", "P", "", ""]);
  });

  it("reveals missed letters after game over", () => {
    const { container } = render(
      <WordDisplay currentWord="apple" guessedLetters={["a"]} isGameOver={true} />
    );
    const all = [...container.querySelectorAll(".current-letter")];
    expect(all.map(el => el.textContent)).toEqual(["A", "P", "P", "L", "E"]);
    expect(container.querySelectorAll(".missed-letter")).toHaveLength(4);
  });

  it("marks the word as English when the UI language is not English", async () => {
    const { default: i18n } = await import("../../src/utils/i18n");
    await i18n.changeLanguage("zh");
    try {
      const { container } = render(
        <WordDisplay currentWord="apple" guessedLetters={[]} isGameOver={false} />
      );
      expect(container.querySelector("section.word")).toHaveAttribute("lang", "en");
    } finally {
      await i18n.changeLanguage("en");
    }
  });
});

describe("Keyboard", () => {
  it("renders all letters and reports guesses", async () => {
    const onGuess = vi.fn();
    render(
      <Keyboard guessedLetters={["a"]} currentWord="apple" isGameOver={false} onGuess={onGuess} />
    );
    expect(screen.getAllByRole("button")).toHaveLength(ALPHABET.length);
    await userEvent.click(screen.getByRole("button", { name: "B" }));
    expect(onGuess).toHaveBeenCalledWith("b");
    const guessed = screen.getByRole("button", { name: "A — correct" });
    expect(guessed).toHaveAttribute("aria-disabled", "true");
    expect(guessed).not.toBeDisabled();
    await userEvent.click(guessed);
    expect(onGuess).toHaveBeenCalledTimes(1);
  });

  it("marks right and wrong letters and disables all after game over", () => {
    render(
      <Keyboard guessedLetters={["a", "z"]} currentWord="apple" isGameOver={true} onGuess={() => {}} />
    );
    expect(screen.getByRole("button", { name: "A — correct" })).toHaveClass("right-letter");
    expect(screen.getByRole("button", { name: "Z — wrong" })).toHaveClass("wrong-letter");
    for (const button of screen.getAllByRole("button")) {
      expect(button).toBeDisabled();
    }
  });
});

describe("DifficultySelector", () => {
  it("locks levels that are not unlocked and calls onChange", async () => {
    const onChange = vi.fn();
    render(
      <DifficultySelector difficulty="easy" unlockedDifficulties={["easy", "medium"]} onChange={onChange} />
    );
    expect(screen.getByRole("button", { name: "Easy" })).toHaveAttribute("aria-current", "true");
    expect(screen.getByRole("button", { name: "Medium" })).toBeEnabled();
    const hard = screen.getByRole("button", { name: "Hard" });
    expect(hard).toBeDisabled();
    expect(hard).toHaveAttribute("aria-describedby", "difficulty-lock-note");
    expect(hard).toHaveAccessibleDescription(/Win 3 games in a row to unlock the next difficulty/);
    expect(screen.getByRole("button", { name: "Expert" })).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: "Medium" }));
    expect(onChange).toHaveBeenCalledWith("medium");
  });
});

describe("GameStatus", () => {
  it("renders nothing before any wrong guess", () => {
    const { container } = render(<GameStatus isGameOver={false} isGameWon={false} wrongGuessedCount={0} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows a farewell for a wrong guess", () => {
    render(<GameStatus isGameOver={false} isGameWon={false} wrongGuessedCount={1} />);
    expect(screen.getByText("Farewell, HTML")).toBeInTheDocument();
  });

  it("shows win and lose messages", () => {
    const { rerender } = render(<GameStatus isGameOver={true} isGameWon={true} wrongGuessedCount={0} />);
    expect(screen.getByRole("heading", { name: "You win!" })).toBeInTheDocument();
    rerender(<GameStatus isGameOver={true} isGameWon={false} wrongGuessedCount={8} />);
    expect(screen.getByRole("heading", { name: "You lose!" })).toBeInTheDocument();
  });
});

describe("Chip", () => {
  it("shows a skull only after it is lost", () => {
    const { rerender, container } = render(
      <Chip index={0} name="HTML" backgroundColor="#000" color="#fff" wrongGuessedCount={0} />
    );
    expect(container.querySelector(".chip-skull")).toBeNull();
    rerender(<Chip index={0} name="HTML" backgroundColor="#000" color="#fff" wrongGuessedCount={1} />);
    expect(container.querySelector(".chip-skull")).not.toBeNull();
    expect(container.querySelector(".chip")).toHaveClass("lost");
  });

  it("exposes the eliminated label only for a lost chip", () => {
    const { rerender } = render(
      <Chip index={0} name="HTML" backgroundColor="#000" color="#fff" wrongGuessedCount={0} />
    );
    expect(screen.queryByText("eliminated")).not.toBeInTheDocument();
    rerender(<Chip index={0} name="HTML" backgroundColor="#000" color="#fff" wrongGuessedCount={1} />);
    expect(screen.getByText("eliminated")).toBeInTheDocument();
  });
});

describe("LevelUpModal", () => {
  it("focuses accept, handles choices, and locks Tab focus", async () => {
    const onChoice = vi.fn();
    render(<LevelUpModal nextDifficulty="medium" onChoice={onChoice} />);
    const accept = screen.getByRole("button", { name: "Yes" });
    const dismiss = screen.getByRole("button", { name: "No thanks" });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(accept).toHaveFocus();

    fireEvent.keyDown(document, { key: "Tab" });
    expect(dismiss).toHaveFocus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(accept).toHaveFocus();

    await userEvent.click(accept);
    expect(onChoice).toHaveBeenCalledWith(true);
    await userEvent.click(dismiss);
    expect(onChoice).toHaveBeenCalledWith(false);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onChoice).toHaveBeenCalledWith(false);
  });

  it("ignores unrelated keys", () => {
    const onChoice = vi.fn();
    render(<LevelUpModal nextDifficulty="medium" onChoice={onChoice} />);
    fireEvent.keyDown(document, { key: "a" });
    expect(onChoice).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Yes" })).toHaveFocus();
  });

  it("falls back to the new game button when focus cannot be restored", () => {
    const newGame = document.createElement("button");
    newGame.className = "new-game";
    const previous = document.createElement("button");
    document.body.append(newGame, previous);
    try {
      previous.focus();
      const { unmount } = render(<LevelUpModal nextDifficulty="medium" onChoice={() => {}} />);
      previous.remove();
      unmount();
      expect(newGame).toHaveFocus();
    } finally {
      newGame.remove();
      previous.remove();
    }
  });
});

describe("WinProgressModal", () => {
  it("continues on button click, Enter, and Escape", async () => {
    const onContinue = vi.fn();
    render(<WinProgressModal nextDifficulty="hard" onContinue={onContinue} />);
    const button = screen.getByRole("button", { name: "Continue" });
    expect(button).toHaveFocus();
    await userEvent.click(button);
    expect(onContinue).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(document, { key: "Enter" });
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onContinue).toHaveBeenCalledTimes(3);
  });

  it("keeps focus on the button when Tab is pressed", () => {
    render(<WinProgressModal nextDifficulty="hard" onContinue={() => {}} />);
    const button = screen.getByRole("button", { name: "Continue" });
    expect(button).toHaveFocus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(button).toHaveFocus();
  });

  it("ignores unrelated keys", () => {
    const onContinue = vi.fn();
    render(<WinProgressModal nextDifficulty="hard" onContinue={onContinue} />);
    fireEvent.keyDown(document, { key: "a" });
    expect(onContinue).not.toHaveBeenCalled();
  });
});
