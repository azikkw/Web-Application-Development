export type Page<T> = Readonly<{
    items: ReadonlyArray<T>;
    total: number;
    page: number;
    size: number;
    pages: number;
}>;

export type PageQuery = Readonly<{
    page?: number;
    size?: number;
}>;

export type SortOrder = 'asc' | 'desc';
