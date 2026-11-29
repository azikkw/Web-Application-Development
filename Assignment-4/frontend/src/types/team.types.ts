import type { PageQuery } from "./page.types";

export interface Team {
  id: number;
  name: string;
  city: string;
  founded_year: number | null;
  league_id: number;
  league_name: string;
}

export interface TeamInput {
  name: string;
  city: string;
  founded_year: number | null;
  league_id: number;
}

export type TeamFilters = PageQuery & {
  search?: string;
  league_id?: number | null;
};
