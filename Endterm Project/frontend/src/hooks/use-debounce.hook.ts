import { useEffect, useState } from 'react';

const DEFAULT_DEBOUNCE_MS = 350;

export const useDebounce = <T>(
    value: T,
    delayMs: number = DEFAULT_DEBOUNCE_MS,
): T => {
    const [debounced, setDebounced] = useState(value);

    useEffect((): (() => void) => {
        const timer = window.setTimeout(
            (): void => setDebounced(value),
            delayMs,
        );
        return (): void => window.clearTimeout(timer);
    }, [value, delayMs]);

    return debounced;
};
