import { MAX_PAGE_SIZE } from '../constants/pagination.constants';
import type { Game } from '../types/game.types';
import type { Page } from '../types/page.types';
import type { Venue, VenueFilters, VenueInput } from '../types/venue.types';
import { apiRequest } from './http-client.api';

export const venuesApi = {
    list: (filters: VenueFilters = {}): Promise<Page<Venue>> =>
        apiRequest<Page<Venue>>('/venues', { query: filters }),
    /** All venues sorted by name, for the venue dropdown of the game form. */
    all: (): Promise<ReadonlyArray<Venue>> =>
        apiRequest<Page<Venue>>('/venues', {
            query: { size: MAX_PAGE_SIZE, sort: 'name', order: 'asc' },
        }).then((page): ReadonlyArray<Venue> => page.items),
    get: (id: number): Promise<Venue> => apiRequest<Venue>(`/venues/${id}`),
    create: (data: VenueInput): Promise<Venue> =>
        apiRequest<Venue>('/venues', { method: 'POST', body: data }),
    update: (id: number, data: VenueInput): Promise<Venue> =>
        apiRequest<Venue>(`/venues/${id}`, { method: 'PUT', body: data }),
    remove: (id: number): Promise<void> =>
        apiRequest<void>(`/venues/${id}`, { method: 'DELETE' }),
    games: (id: number): Promise<ReadonlyArray<Game>> =>
        apiRequest<ReadonlyArray<Game>>(`/venues/${id}/games`),
} as const;
