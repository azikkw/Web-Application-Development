import type { PageQuery } from "./page.types";

export interface League {
  id: number;
  name: string;
  country: string;
}

export type LeagueInput = Omit<League, "id">;

export type LeagueFilters = PageQuery & {
  search?: string;
  country?: string;
};
