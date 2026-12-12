import type { SortOrder } from '../types/page.types';
import type { Surface, VenueSort } from '../types/venue.types';

export const SURFACES: ReadonlyArray<
    Readonly<{ value: Surface; label: string }>
> = [
    { value: 'artificial', label: 'Artificial turf' },
    { value: 'grass', label: 'Natural grass' },
    { value: 'indoor', label: 'Indoor hall' },
    { value: 'hard_court', label: 'Hard court' },
    { value: 'sand', label: 'Sand' },
];

export const VENUE_SORT_OPTIONS: ReadonlyArray<
    Readonly<{ key: string; label: string; sort: VenueSort; order: SortOrder }>
> = [
    { key: 'name', label: 'Name A–Z', sort: 'name', order: 'asc' },
    {
        key: 'busiest',
        label: 'Most upcoming games',
        sort: 'upcoming_games',
        order: 'desc',
    },
    {
        key: 'newest',
        label: 'Recently added',
        sort: 'created_at',
        order: 'desc',
    },
];

export const DEFAULT_VENUE_SORT_KEY = 'name';

/** Same limits as the backend validation. */
export const VENUE_LIMITS = {
    MAX_NAME_LENGTH: 120,
    MAX_ADDRESS_LENGTH: 200,
    MAX_DISTRICT_LENGTH: 80,
    MAX_DESCRIPTION_LENGTH: 500,
} as const;
