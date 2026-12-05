import type { CSSProperties } from "react"
import clsx from "clsx"

interface ChipProps {
  index: number
  name: string
  backgroundColor: string
  color: string
  wrongGuessedCount: number
}

export default function Chip({ index, name, backgroundColor, color, wrongGuessedCount }: ChipProps) {
  const styles: CSSProperties = { backgroundColor, color }
  const isLost = wrongGuessedCount > index

  return (
    <span
      className={clsx("chip", isLost && "lost")}
      style={styles}
    >
      {isLost && <span className="chip-skull" aria-hidden="true">💀</span>}
      {name}
    </span>
  )
}
