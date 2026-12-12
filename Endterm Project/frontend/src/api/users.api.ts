import type { Game, MyGamesFilters } from '../types/game.types';
import type { Page } from '../types/page.types';
import type {
    PasswordChangeInput,
    ProfileInput,
    TokenResponse,
    User,
} from '../types/user.types';
import { apiRequest } from './http-client.api';

export const usersApi = {
    updateProfile: (data: ProfileInput): Promise<User> =>
        apiRequest<User>('/users/me', { method: 'PATCH', body: data }),
    changePassword: (data: PasswordChangeInput): Promise<TokenResponse> =>
        apiRequest<TokenResponse>('/users/me/password', {
            method: 'PUT',
            body: data,
        }),
    deleteAccount: (password: string): Promise<void> =>
        apiRequest<void>('/users/me', { method: 'DELETE', body: { password } }),
    myGames: (filters: MyGamesFilters): Promise<Page<Game>> =>
        apiRequest<Page<Game>>('/users/me/games', { query: filters }),
} as const;
