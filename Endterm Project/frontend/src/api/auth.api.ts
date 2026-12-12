import type { RegisterInput, TokenResponse, User } from '../types/user.types';
import { apiRequest } from './http-client.api';

export const authApi = {
    register: (data: RegisterInput): Promise<TokenResponse> =>
        apiRequest<TokenResponse>('/auth/register', {
            method: 'POST',
            body: data,
        }),
    login: (email: string, password: string): Promise<TokenResponse> =>
        apiRequest<TokenResponse>('/auth/login', {
            method: 'POST',
            body: { email, password },
        }),
    logout: (): Promise<void> =>
        apiRequest<void>('/auth/logout', { method: 'POST' }),
    me: (): Promise<User> => apiRequest<User>('/auth/me'),
} as const;
