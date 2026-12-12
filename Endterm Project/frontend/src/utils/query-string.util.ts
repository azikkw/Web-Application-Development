export type QueryParams = Readonly<
    Record<string, string | number | boolean | null | undefined>
>;

/** `{ page: 2, search: '', available: false }` -> `'?page=2'`; empty values and `false` are skipped. */
export const buildQueryString = (params: QueryParams = {}): string => {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (
            value === undefined ||
            value === null ||
            value === '' ||
            value === false
        ) {
            continue;
        }
        search.set(key, String(value));
    }
    const qs = search.toString();
    return qs ? `?${qs}` : '';
};
