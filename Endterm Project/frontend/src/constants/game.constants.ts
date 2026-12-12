import type {
    GameLevel,
    GameSort,
    GameStatus,
    GameWhen,
    Sport,
} from '../types/game.types';
import type { SortOrder } from '../types/page.types';

export const SPORTS: ReadonlyArray<
    Readonly<{ value: Sport; label: string; icon: string }>
> = [
    { value: 'football', label: 'Football', icon: '⚽' },
    { value: 'basketball', label: 'Basketball', icon: '🏀' },
    { value: 'volleyball', label: 'Volleyball', icon: '🏐' },
];

export const GAME_LEVELS: ReadonlyArray<
    Readonly<{ value: GameLevel; label: string }>
> = [
    { value: 'any', label: 'All levels' },
    { value: 'beginner', label: 'Beginner' },
    { value: 'intermediate', label: 'Intermediate' },
    { value: 'advanced', label: 'Advanced' },
];

export const GAME_STATUSES: ReadonlyArray<
    Readonly<{ value: GameStatus; label: string }>
> = [
    { value: 'open', label: 'Open' },
    { value: 'closed', label: 'Registration closed' },
    { value: 'cancelled', label: 'Cancelled' },
];

export const GAME_WHEN_OPTIONS: ReadonlyArray<
    Readonly<{ value: GameWhen; label: string }>
> = [
    { value: 'upcoming', label: 'Upcoming' },
    { value: 'past', label: 'Past' },
];

/** Sort options of the games list; `key` is what the URL stores. */
export const GAME_SORT_OPTIONS: ReadonlyArray<
    Readonly<{ key: string; label: string; sort: GameSort; order: SortOrder }>
> = [
    { key: 'soonest', label: 'Soonest first', sort: 'starts_at', order: 'asc' },
    { key: 'latest', label: 'Latest first', sort: 'starts_at', order: 'desc' },
    { key: 'cheapest', label: 'Cheapest first', sort: 'price', order: 'asc' },
    {
        key: 'most_spots',
        label: 'Most spots left',
        sort: 'spots_left',
        order: 'desc',
    },
    {
        key: 'newest',
        label: 'Recently added',
        sort: 'created_at',
        order: 'desc',
    },
];

export const DEFAULT_GAME_SORT_KEY = 'soonest';

/** Same limits as the backend validation. */
export const GAME_LIMITS = {
    MIN_TITLE_LENGTH: 3,
    MAX_TITLE_LENGTH: 120,
    MIN_DURATION: 30,
    MAX_DURATION: 240,
    MIN_CAPACITY: 2,
    MAX_CAPACITY: 30,
    MAX_PRICE: 100_000,
    MAX_DESCRIPTION_LENGTH: 1000,
} as const;

export const DEFAULT_DURATION_MINUTES = 90;
export const DEFAULT_CAPACITY = 10;
export const CURRENCY = '₸';
