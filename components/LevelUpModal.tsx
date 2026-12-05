import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import type { Difficulty } from "../src/constants";

interface LevelUpModalProps {
  nextDifficulty: Difficulty;
  onChoice: (accept: boolean) => void;
}

function isFocusRestorable(el: Element | null): el is HTMLElement {
  return el instanceof HTMLElement && el.isConnected && !(el instanceof HTMLButtonElement && el.disabled)
}

export default function LevelUpModal({ nextDifficulty, onChoice }: LevelUpModalProps) {
  const { t } = useTranslation()
  const acceptRef = useRef<HTMLButtonElement>(null)
  const dismissRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previouslyFocused = document.activeElement
    acceptRef.current?.focus()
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
      if (e.key === "Escape") {
        onChoice(false);
      } else if (e.key === "Tab") {
        e.preventDefault();
        if (document.activeElement === acceptRef.current) {
          dismissRef.current?.focus();
        } else {
          acceptRef.current?.focus();
        }
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onChoice]);

  return (
    <div className="level-up-overlay" role="dialog" aria-modal="true" aria-labelledby="level-up-text">
      <div className="level-up-prompt">
        <h2 id="level-up-text">{t("levelUpPrompt", { level: t(nextDifficulty) })}</h2>
        <div className="level-up-buttons">
          <button ref={acceptRef} className="level-up-accept" onClick={() => onChoice(true)}>{t("accept")}</button>
          <button ref={dismissRef} className="level-up-dismiss" onClick={() => onChoice(false)}>{t("dismiss")}</button>
        </div>
      </div>
    </div>
  );
}
