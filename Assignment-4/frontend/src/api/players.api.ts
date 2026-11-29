import type { Page } from "../types/page.types";
import type { Player, PlayerFilters, PlayerInput } from "../types/player.types";
import { apiRequest } from "./http-client.api";

export const playersApi = {
  list: (filters: PlayerFilters = {}) => apiRequest<Page<Player>>("/players", { query: filters }),
  get: (id: number) => apiRequest<Player>(`/players/${id}`),
  update: (id: number, data: Partial<PlayerInput>) =>
    apiRequest<Player>(`/players/${id}`, { method: "PATCH", body: data }),
  remove: (id: number) => apiRequest<void>(`/players/${id}`, { method: "DELETE" }),
};
