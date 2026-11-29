import type { Position } from "../types/player.types";

export const POSITIONS: { value: Position; label: string }[] = [
  { value: "GK", label: "Goalkeeper" },
  { value: "DF", label: "Defender" },
  { value: "MF", label: "Midfielder" },
  { value: "FW", label: "Forward" },
];

/** Same limits as the backend validation. */
export const PLAYER_LIMITS = {
  minAge: 15,
  maxAge: 50,
  minShirtNumber: 1,
  maxShirtNumber: 99,
} as const;

export const AGE_FILTER_OPTIONS = [18, 21, 25, 30, 35];
