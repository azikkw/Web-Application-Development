import type { PageQuery } from './page.types';
import type { UserShort } from './user.types';

export type Comment = Readonly<{
    id: number;
    text: string;
    author: UserShort;
    created_at: string;
    updated_at: string | null;
    is_author: boolean;
    can_delete: boolean;
}>;

export type CommentFilters = PageQuery &
    Readonly<{
        order?: 'asc' | 'desc';
    }>;
