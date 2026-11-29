/** Paginated list as returned by the API. */
export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export type PageQuery = {
  page?: number;
  size?: number;
};
