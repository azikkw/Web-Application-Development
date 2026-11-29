import { MAX_PAGE_SIZE } from "../constants/pagination.constants";
import type { Page } from "../types/page.types";
import type { Player, PlayerInput } from "../types/player.types";
import type { Team, TeamFilters, TeamInput } from "../types/team.types";
import { apiRequest } from "./http-client.api";

export const teamsApi = {
  list: (filters: TeamFilters = {}) => apiRequest<Page<Team>>("/teams", { query: filters }),
  /** All teams in one request, for dropdowns. */
  all: () => apiRequest<Page<Team>>("/teams", { query: { size: MAX_PAGE_SIZE } }).then((page) => page.items),
  get: (id: number) => apiRequest<Team>(`/teams/${id}`),
  create: (data: TeamInput) => apiRequest<Team>("/teams", { method: "POST", body: data }),
  update: (id: number, data: TeamInput) => apiRequest<Team>(`/teams/${id}`, { method: "PUT", body: data }),
  remove: (id: number) => apiRequest<void>(`/teams/${id}`, { method: "DELETE" }),
  players: (id: number) => apiRequest<Player[]>(`/teams/${id}/players`),
  addPlayer: (id: number, data: PlayerInput) =>
    apiRequest<Player>(`/teams/${id}/players`, { method: "POST", body: data }),
};
