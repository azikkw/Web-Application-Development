import { MAX_PAGE_SIZE } from "../constants/pagination.constants";
import type { League, LeagueFilters, LeagueInput } from "../types/league.types";
import type { Page } from "../types/page.types";
import type { Team } from "../types/team.types";
import { apiRequest } from "./http-client.api";

export const leaguesApi = {
  list: (filters: LeagueFilters = {}) => apiRequest<Page<League>>("/leagues", { query: filters }),
  /** All leagues in one request, for dropdowns. */
  all: () => apiRequest<Page<League>>("/leagues", { query: { size: MAX_PAGE_SIZE } }).then((page) => page.items),
  get: (id: number) => apiRequest<League>(`/leagues/${id}`),
  create: (data: LeagueInput) => apiRequest<League>("/leagues", { method: "POST", body: data }),
  update: (id: number, data: LeagueInput) => apiRequest<League>(`/leagues/${id}`, { method: "PUT", body: data }),
  remove: (id: number) => apiRequest<void>(`/leagues/${id}`, { method: "DELETE" }),
  teams: (id: number) => apiRequest<Team[]>(`/leagues/${id}/teams`),
};
