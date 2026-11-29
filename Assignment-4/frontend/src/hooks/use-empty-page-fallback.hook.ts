import { useEffect } from "react";

import type { Page } from "../types/page.types";

/** Deleting the last item on a page leaves it empty: step back to the previous page. */
export function useEmptyPageFallback<T>(data: Page<T> | null, page: number, goToPage: (page: number) => void) {
  useEffect(() => {
    if (data && data.items.length === 0 && page > 1) goToPage(page - 1);
  }, [data, page, goToPage]);
}
