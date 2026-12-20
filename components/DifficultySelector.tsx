import { useMemo } from "react";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { difficultyOrder, type Difficulty } from "../src/constants";

interface DifficultySelectorProps {
  difficulty: Difficulty;
  unlockedDifficulties: Difficulty[];
  onChange: (level: Difficulty) => void;
}

export default function DifficultySelector({ difficulty, unlockedDifficulties, onChange }: DifficultySelectorProps) {
  const { t } = useTranslation()

  const difficultyButtons = useMemo(() =>
    difficultyOrder.map((level) => {
      const isLocked = !unlockedDifficulties.includes(level)
      return (
        <button
          key={level}
          className={clsx(
            "difficulty-button",
            difficulty === level && "active",
            isLocked && "locked"
          )}
          disabled={isLocked}
          aria-current={difficulty === level ? "true" : undefined}
          aria-describedby={isLocked ? "difficulty-lock-note" : undefined}
          title={isLocked ? t("unlockRule") : undefined}
          onClick={() => onChange(level)}
        >
          {t(level)}
        </button>
      )
    }), [difficulty, unlockedDifficulties, onChange, t]);

  return (
    <section className="difficulty-selector" aria-label={t("difficultySelector")}>
      {difficultyButtons}
      <p id="difficulty-lock-note" className="sr-only">
        {t("locked")}. {t("unlockRule")}
      </p>
    </section>
  );
}
