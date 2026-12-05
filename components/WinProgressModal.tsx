import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import type { Difficulty } from "../src/constants";

interface WinProgressModalProps {
  nextDifficulty: Difficulty;
  onContinue: () => void;
}

function isFocusRestorable(el: Element | null): el is HTMLElement {
  return el instanceof HTMLElement && el.isConnected && !(el instanceof HTMLButtonElement && el.disabled)
}

export default function WinProgressModal({ nextDifficulty, onContinue }: WinProgressModalProps) {
  const { t } = useTranslation()
  const continueRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previouslyFocused = document.activeElement
    continueRef.current?.focus()
    return () => {
      if (isFocusRestorable(previouslyFocused)) {
        previouslyFocused.focus()
      } else {
        document.querySelector<HTMLElement>("button.new-game")?.focus()
      }
    }
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onContinue();
      } else if (e.key === "Tab") {
        e.preventDefault();
        continueRef.current?.focus();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onContinue]);

  return (
    <div className="level-up-overlay" role="dialog" aria-modal="true" aria-labelledby="win-progress-text">
      <div className="level-up-prompt">
        <h2 id="win-progress-text">{t("winProgress", { level: t(nextDifficulty) })}</h2>
        <div className="level-up-buttons">
          <button ref={continueRef} className="level-up-continue" onClick={onContinue}>{t("continue")}</button>
        </div>
      </div>
    </div>
  );
}
