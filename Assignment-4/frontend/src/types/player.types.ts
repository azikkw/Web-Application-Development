import type { PageQuery } from "./page.types";

export type Position = "GK" | "DF" | "MF" | "FW";

export interface Player {
  id: number;
  name: string;
  position: Position;
  age: number;
  shirt_number: number;
  team_id: number;
  team_name: string;
}

export interface PlayerInput {
  name: string;
  position: Position;
  age: number;
  shirt_number: number;
}

export type PlayerFilters = PageQuery & {
  search?: string;
  team_id?: number | null;
  league_id?: number | null;
  position?: Position | "";
  min_age?: number | null;
  max_age?: number | null;
};
