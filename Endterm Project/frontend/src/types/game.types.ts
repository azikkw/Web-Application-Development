import type { PageQuery, SortOrder } from './page.types';
import type { UserShort } from './user.types';
import type { VenueShort } from './venue.types';

export type Sport = 'football' | 'basketball' | 'volleyball';
export type GameLevel = 'any' | 'beginner' | 'intermediate' | 'advanced';
export type GameStatus = 'open' | 'closed' | 'cancelled';
export type GameSort = 'starts_at' | 'price' | 'spots_left' | 'created_at';
export type GameWhen = 'upcoming' | 'past';

export type Game = Readonly<{
    id: number;
    title: string;
    sport: Sport;
    level: GameLevel;
    starts_at: string;
    duration_minutes: number;
    capacity: number;
    price: number;
    description: string | null;
    status: GameStatus;
    players_count: number;
    spots_left: number;
    is_past: boolean;
    venue: VenueShort;
    organizer: UserShort;
    is_joined: boolean;
    is_organizer: boolean;
    created_at: string;
}>;

export type GameInput = Readonly<{
    title: string;
    sport: Sport;
    level: GameLevel;
    starts_at: string;
    duration_minutes: number;
    capacity: number;
    price: number;
    description: string | null;
    venue_id: number;
}>;

export type GameUpdate = Partial<GameInput> &
    Readonly<{
        status?: GameStatus;
    }>;

export type GameFilters = PageQuery &
    Readonly<{
        search?: string;
        sport?: Sport | '';
        level?: GameLevel | '';
        when?: GameWhen;
        starts_after?: string | null;
        starts_before?: string | null;
        available?: boolean;
        sort?: GameSort;
        order?: SortOrder;
    }>;

export type MyGamesRole = 'player' | 'organizer';

export type MyGamesFilters = PageQuery &
    Readonly<{
        role: MyGamesRole;
        when: GameWhen;
    }>;

export type Participant = Readonly<{
    user: UserShort;
    joined_at: string;
    is_organizer: boolean;
}>;
