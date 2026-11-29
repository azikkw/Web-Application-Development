export type QueryParams = Record<string, string | number | null | undefined>;

/** `{ page: 2, search: "", team_id: null }` → `"?page=2"`; empty values are skipped. */
export function buildQueryString(params: QueryParams = {}): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}
