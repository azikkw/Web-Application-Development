import type { Team } from "../types/team.types";
import { apiRequest } from "./http-client.api";

export const favoritesApi = {
  list: () => apiRequest<Team[]>("/me/favorites"),
  add: (teamId: number) => apiRequest<Team>(`/me/favorites/${teamId}`, { method: "POST" }),
  remove: (teamId: number) => apiRequest<void>(`/me/favorites/${teamId}`, { method: "DELETE" }),
};
