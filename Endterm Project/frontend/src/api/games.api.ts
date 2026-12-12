import type {
    Game,
    GameFilters,
    GameInput,
    GameUpdate,
    Participant,
} from '../types/game.types';
import type { Page } from '../types/page.types';
import { apiRequest } from './http-client.api';

export const gamesApi = {
    list: (filters: GameFilters = {}): Promise<Page<Game>> =>
        apiRequest<Page<Game>>('/games', { query: filters }),
    get: (id: number): Promise<Game> => apiRequest<Game>(`/games/${id}`),
    create: (data: GameInput): Promise<Game> =>
        apiRequest<Game>('/games', { method: 'POST', body: data }),
    update: (id: number, data: GameUpdate): Promise<Game> =>
        apiRequest<Game>(`/games/${id}`, { method: 'PATCH', body: data }),
    remove: (id: number): Promise<void> =>
        apiRequest<void>(`/games/${id}`, { method: 'DELETE' }),
    participants: (id: number): Promise<ReadonlyArray<Participant>> =>
        apiRequest<ReadonlyArray<Participant>>(`/games/${id}/participants`),
    join: (id: number): Promise<Game> =>
        apiRequest<Game>(`/games/${id}/participants`, { method: 'POST' }),
    /** Leave (own user id) or, as the organizer, remove another player. */
    removeParticipant: (id: number, userId: number): Promise<Game> =>
        apiRequest<Game>(`/games/${id}/participants/${userId}`, {
            method: 'DELETE',
        }),
} as const;
