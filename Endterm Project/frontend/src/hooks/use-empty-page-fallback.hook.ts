import { useEffect } from 'react';

import type { Page } from '../types/page.types';

/** When a page of results comes back empty (e.g. after a delete), step back to the previous page. */
export const useEmptyPageFallback = <T>(
    data: Page<T> | null,
    page: number,
    goToPage: (page: number) => void,
): void => {
    useEffect((): void => {
        if (data && data.items.length === 0 && page > 1) {
            goToPage(page - 1);
        }
    }, [data, page, goToPage]);
};
