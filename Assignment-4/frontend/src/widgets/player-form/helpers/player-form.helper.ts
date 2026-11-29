import { PLAYER_LIMITS } from "../../../constants/player.constants";
import type { Player, PlayerInput, Position } from "../../../types/player.types";
import { checkInteger, isBlank } from "../../../utils/validation.util";

export interface PlayerFormValues {
  name: string;
  position: Position | "";
  age: string;
  shirtNumber: string;
}

export function initialPlayerValues(player?: Player): PlayerFormValues {
  return {
    name: player?.name ?? "",
    position: player?.position ?? "",
    age: player ? String(player.age) : "",
    shirtNumber: player ? String(player.shirt_number) : "",
  };
}

/** Error keys match the API field names, so server 422 errors land on the same fields. */
export function validatePlayer(values: PlayerFormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  if (isBlank(values.name)) errors.name = "Name is required";
  if (!values.position) errors.position = "Choose a position";
  const ageError = checkInteger(values.age, PLAYER_LIMITS.minAge, PLAYER_LIMITS.maxAge);
  if (ageError) errors.age = ageError;
  const shirtError = checkInteger(values.shirtNumber, PLAYER_LIMITS.minShirtNumber, PLAYER_LIMITS.maxShirtNumber);
  if (shirtError) errors.shirt_number = shirtError;
  return errors;
}

export function toPlayerInput(values: PlayerFormValues): PlayerInput {
  return {
    name: values.name.trim(),
    position: values.position as Position,
    age: Number(values.age),
    shirt_number: Number(values.shirtNumber),
  };
}
