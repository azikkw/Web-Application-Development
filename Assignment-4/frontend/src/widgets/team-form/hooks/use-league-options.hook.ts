import { leaguesApi } from "../../../api/leagues.api";
import { useFetch } from "../../../hooks/use-fetch.hook";

/** Leagues for the "League" dropdown of the team form. */
export function useLeagueOptions() {
  return useFetch(() => leaguesApi.all(), []);
}
