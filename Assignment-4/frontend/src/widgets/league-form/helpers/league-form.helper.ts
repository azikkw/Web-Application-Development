import type { League, LeagueInput } from "../../../types/league.types";
import { isBlank } from "../../../utils/validation.util";

export interface LeagueFormValues {
  name: string;
  country: string;
}

export function initialLeagueValues(league?: League): LeagueFormValues {
  return { name: league?.name ?? "", country: league?.country ?? "" };
}

export function validateLeague(values: LeagueFormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  if (isBlank(values.name)) errors.name = "Name is required";
  if (isBlank(values.country)) errors.country = "Country is required";
  return errors;
}

export function toLeagueInput(values: LeagueFormValues): LeagueInput {
  return { name: values.name.trim(), country: values.country.trim() };
}
