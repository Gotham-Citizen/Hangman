import { useMemo } from "react";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { ALPHABET } from "../src/constants";

interface KeyboardProps {
  guessedLetters: string[];
  currentWord: string;
  isGameOver: boolean;
  onGuess: (letter: string) => void;
}

export default function Keyboard({ guessedLetters, currentWord, isGameOver, onGuess }: KeyboardProps) {
  const { t } = useTranslation()

  const keyboardButtons = useMemo(() =>
    ALPHABET.split("").map(letter => {
      const isGuessed = guessedLetters.includes(letter);
      const isCorrect = isGuessed && currentWord.includes(letter);
      const upper = letter.toUpperCase();
      const accessibleName = isGuessed
        ? t(isCorrect ? "keyCorrect" : "keyWrong", { letter: upper })
        : undefined;
      return (
        <button
          key={letter}
          className={clsx(
            isCorrect && 'right-letter',
            isGuessed && !isCorrect && 'wrong-letter'
          )}
          onClick={() => {
            if (!isGuessed) onGuess(letter);
          }}
          aria-label={accessibleName}
          aria-disabled={isGuessed ? "true" : undefined}
          disabled={isGameOver}
        >
          {upper}
        </button>
      );
    }), [guessedLetters, currentWord, isGameOver, onGuess, t]);

  return (
    <section className="keyboard" aria-label={t("keyboard")}>
      {keyboardButtons}
    </section>
  );
}
