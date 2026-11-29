import { positionLabel } from "../../helpers/position.helper";
import type { Position } from "../../types/player.types";
import { cn } from "../../utils/class-names.util";
import styles from "./position-badge.module.css";

interface PositionBadgeProps {
  position: Position;
  /** Also show "Forward" etc. next to the code (hidden on phones). */
  withLabel?: boolean;
}

export function PositionBadge({ position, withLabel = false }: PositionBadgeProps) {
  return (
    <>
      <span className={cn(styles.badge, styles[position])}>{position}</span>
      {withLabel && <span className={cn(styles.label, "hide-sm")}>{positionLabel(position)}</span>}
    </>
  );
}
