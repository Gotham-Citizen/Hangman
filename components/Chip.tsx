import type { CSSProperties } from "react"
import clsx from "clsx"
import { useTranslation } from "react-i18next"

interface ChipProps {
  index: number
  name: string
  backgroundColor: string
  color: string
  wrongGuessedCount: number
}

export default function Chip({ index, name, backgroundColor, color, wrongGuessedCount }: ChipProps) {
  const { t } = useTranslation()
  const isLost = wrongGuessedCount > index
  // Lost chips get a dark overlay, so their label switches to a light color to keep 4.5:1 contrast
  const styles: CSSProperties = isLost ? { backgroundColor, color: "#f9f4da" } : { backgroundColor, color }

  return (
    <span
      className={clsx("chip", isLost && "lost")}
      style={styles}
    >
      {isLost && <span className="chip-skull" aria-hidden="true">💀</span>}
      <span className="chip-name">{name}</span>
      {isLost && <span className="sr-only"> {t("eliminated")}</span>}
    </span>
  )
}
