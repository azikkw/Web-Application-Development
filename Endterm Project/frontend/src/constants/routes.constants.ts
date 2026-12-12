export const ROUTES = {
    HOME: '/',
    GAMES: '/games',
    GAME_NEW: '/games/new',
    GAME: (id: number | string): string => `/games/${id}`,
    GAME_EDIT: (id: number | string): string => `/games/${id}/edit`,
    VENUES: '/venues',
    VENUE: (id: number | string): string => `/venues/${id}`,
    MY_GAMES: '/my-games',
    PROFILE: '/profile',
    LOGIN: '/login',
    REGISTER: '/register',
} as const;
