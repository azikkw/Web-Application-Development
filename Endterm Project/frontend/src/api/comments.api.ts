import type { Comment, CommentFilters } from '../types/comment.types';
import type { Page } from '../types/page.types';
import { apiRequest } from './http-client.api';

export const commentsApi = {
    list: (
        gameId: number,
        filters: CommentFilters = {},
    ): Promise<Page<Comment>> =>
        apiRequest<Page<Comment>>(`/games/${gameId}/comments`, {
            query: filters,
        }),
    create: (gameId: number, text: string): Promise<Comment> =>
        apiRequest<Comment>(`/games/${gameId}/comments`, {
            method: 'POST',
            body: { text },
        }),
    update: (id: number, text: string): Promise<Comment> =>
        apiRequest<Comment>(`/comments/${id}`, {
            method: 'PATCH',
            body: { text },
        }),
    remove: (id: number): Promise<void> =>
        apiRequest<void>(`/comments/${id}`, { method: 'DELETE' }),
} as const;
