export const ROUTES = {
  home: "/",
  leagues: "/leagues",
  teams: "/teams",
  team: (id: number | string) => `/teams/${id}`,
  players: "/players",
  favorites: "/favorites",
  login: "/login",
  register: "/register",
} as const;
