import { STORAGE_KEYS } from '../constants/storage.constants';
import { safeStorage } from '../utils/storage.util';

/** Where the JWT access token lives between page reloads. */
export const tokenStore = {
    get: (): string | null => safeStorage.get(STORAGE_KEYS.TOKEN),
    set: (token: string): void => safeStorage.set(STORAGE_KEYS.TOKEN, token),
    clear: (): void => safeStorage.remove(STORAGE_KEYS.TOKEN),
} as const;
