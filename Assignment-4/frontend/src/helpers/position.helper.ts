import { POSITIONS } from "../constants/player.constants";
import type { Position } from "../types/player.types";

/** "FW" → "Forward" */
export function positionLabel(position: Position): string {
  return POSITIONS.find((p) => p.value === position)?.label ?? position;
}
