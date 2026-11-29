import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";

/**
 * Filters and the current page live in the URL (?search=...&page=2),
 * so a filtered list can be refreshed, bookmarked or shared.
 */
export function useQueryParams() {
  const [params, setParams] = useSearchParams();

  const getString = useCallback((key: string) => params.get(key) ?? "", [params]);

  const getNumber = useCallback(
    (key: string): number | null => {
      const raw = params.get(key);
      if (raw === null || raw === "") return null;
      const value = Number(raw);
      return Number.isFinite(value) ? value : null;
    },
    [params],
  );

  /** Update some params. Any change other than `page` sends the user back to page 1. */
  const update = useCallback(
    (changes: Record<string, string | number | null | undefined>) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          for (const [key, value] of Object.entries(changes)) {
            if (value === null || value === undefined || value === "") next.delete(key);
            else next.set(key, String(value));
          }
          if (!("page" in changes)) next.delete("page");
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  const page = Math.max(1, getNumber("page") ?? 1);

  return { getString, getNumber, update, page };
}
