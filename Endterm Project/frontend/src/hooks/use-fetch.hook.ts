import { useCallback, useEffect, useState } from 'react';
import { toApiError, type ApiError } from '../helpers/api-error.helper';

export type FetchState<T> = Readonly<{
    data: T | null;
    error: ApiError | null;
    loading: boolean;
    reload: () => void;
    /** Replace the data locally, e.g. with the object returned by a mutation. */
    setData: (data: T) => void;
}>;

type State<T> = Readonly<{
    data: T | null;
    error: ApiError | null;
    loading: boolean;
}>;

/**
 * Runs `load` whenever it changes (pass a function memoized with useCallback)
 * and keeps loading / error / data state. Old data stays visible while new data loads.
 */
export const useFetch = <T>(load: () => Promise<T>): FetchState<T> => {
    const [state, setState] = useState<State<T>>({
        data: null,
        error: null,
        loading: true,
    });
    const [reloadKey, setReloadKey] = useState(0);

    useEffect((): (() => void) => {
        let cancelled = false;
        setState((s): State<T> => ({ ...s, loading: true, error: null }));

        load()
            .then((data): void => {
                if (!cancelled) {
                    setState({ data, error: null, loading: false });
                }
            })
            .catch((error: unknown): void => {
                if (!cancelled) {
                    setState(
                        (s): State<T> => ({
                            data: s.data,
                            error: toApiError(error),
                            loading: false,
                        }),
                    );
                }
            });

        return (): void => {
            cancelled = true;
        };
    }, [load, reloadKey]);

    const reload = useCallback(
        (): void => setReloadKey((k): number => k + 1),
        [],
    );
    const setData = useCallback(
        (data: T): void => setState({ data, error: null, loading: false }),
        [],
    );

    return { ...state, reload, setData };
};
