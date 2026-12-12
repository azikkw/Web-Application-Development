/**
 * localStorage that never throws: it can be unavailable
 * (private mode, blocked site data), and the app must still work.
 */
export const safeStorage = {
    get: (key: string): string | null => {
        try {
            return localStorage.getItem(key);
        } catch {
            return null;
        }
    },
    set: (key: string, value: string): void => {
        try {
            localStorage.setItem(key, value);
        } catch {
            /* ignore: the value simply won't survive a reload */
        }
    },
    remove: (key: string): void => {
        try {
            localStorage.removeItem(key);
        } catch {
            /* ignore */
        }
    },
} as const;
