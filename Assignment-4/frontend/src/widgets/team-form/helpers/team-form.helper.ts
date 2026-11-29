import { TEAM_LIMITS } from "../../../constants/team.constants";
import type { Team, TeamInput } from "../../../types/team.types";
import { checkInteger, isBlank } from "../../../utils/validation.util";

export interface TeamFormValues {
  name: string;
  city: string;
  founded: string;
  leagueId: string;
}

export function initialTeamValues(team?: Team, defaultLeagueId?: number | null): TeamFormValues {
  return {
    name: team?.name ?? "",
    city: team?.city ?? "",
    founded: team?.founded_year != null ? String(team.founded_year) : "",
    leagueId: String(team?.league_id ?? defaultLeagueId ?? ""),
  };
}

/** Error keys match the API field names, so server 422 errors land on the same fields. */
export function validateTeam(values: TeamFormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  if (isBlank(values.name)) errors.name = "Name is required";
  if (isBlank(values.city)) errors.city = "City is required";
  const foundedError = checkInteger(values.founded, TEAM_LIMITS.minFoundedYear, TEAM_LIMITS.maxFoundedYear, false);
  if (foundedError) errors.founded_year = foundedError;
  if (!values.leagueId) errors.league_id = "Choose a league";
  return errors;
}

export function toTeamInput(values: TeamFormValues): TeamInput {
  return {
    name: values.name.trim(),
    city: values.city.trim(),
    founded_year: values.founded.trim() === "" ? null : Number(values.founded),
    league_id: Number(values.leagueId),
  };
}
