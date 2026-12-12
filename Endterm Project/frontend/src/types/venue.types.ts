import type { PageQuery, SortOrder } from './page.types';
import type { UserShort } from './user.types';

export type Surface = 'grass' | 'artificial' | 'indoor' | 'hard_court' | 'sand';

export type VenueSort = 'name' | 'created_at' | 'upcoming_games';

export type Venue = Readonly<{
    id: number;
    name: string;
    address: string;
    district: string;
    surface: Surface;
    description: string | null;
    created_by: UserShort | null;
    upcoming_games_count: number;
    is_owner: boolean;
    created_at: string;
}>;

export type VenueShort = Readonly<{
    id: number;
    name: string;
    address: string;
    district: string;
}>;

export type VenueInput = Readonly<{
    name: string;
    address: string;
    district: string;
    surface: Surface;
    description: string | null;
}>;

export type VenueFilters = PageQuery &
    Readonly<{
        search?: string;
        surface?: Surface | '';
        sort?: VenueSort;
        order?: SortOrder;
    }>;
