import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export type QueryChanges = Readonly<
    Record<string, string | number | boolean | null | undefined>
>;

export type QueryParamsApi = Readonly<{
    getString: (key: string) => string;
    getNumber: (key: string) => number | null;
    getBoolean: (key: string) => boolean;
    /** Any change other than `page` sends the user back to page 1. */
    update: (changes: QueryChanges) => void;
    page: number;
}>;

/**
 * Filters, sorting, tabs and the current page live in the URL,
 * so a view survives a reload and can be bookmarked or shared.
 */
export const useQueryParams = (): QueryParamsApi => {
    const [params, setParams] = useSearchParams();

    const getString = useCallback(
        (key: string): string => params.get(key) ?? '',
        [params],
    );

    const getNumber = useCallback(
        (key: string): number | null => {
            const raw = params.get(key);
            if (raw === null || raw === '') {
                return null;
            }
            const value = Number(raw);
            return Number.isFinite(value) ? value : null;
        },
        [params],
    );

    const getBoolean = useCallback(
        (key: string): boolean => params.get(key) === 'true',
        [params],
    );

    const update = useCallback(
        (changes: QueryChanges): void => {
            setParams(
                (current): URLSearchParams => {
                    const next = new URLSearchParams(current);
                    for (const [key, value] of Object.entries(changes)) {
                        if (
                            value === null ||
                            value === undefined ||
                            value === '' ||
                            value === false
                        ) {
                            next.delete(key);
                        } else {
                            next.set(key, String(value));
                        }
                    }
                    if (!('page' in changes)) {
                        next.delete('page');
                    }
                    return next;
                },
                { replace: true },
            );
        },
        [setParams],
    );

    const page = Math.max(1, getNumber('page') ?? 1);

    return useMemo(
        (): QueryParamsApi => ({
            getString,
            getNumber,
            getBoolean,
            update,
            page,
        }),
        [getString, getNumber, getBoolean, update, page],
    );
};
