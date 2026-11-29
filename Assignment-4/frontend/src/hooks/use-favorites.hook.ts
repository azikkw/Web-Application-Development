import { useCallback, useEffect, useState } from "react";

import { favoritesApi } from "../api/favorites.api";
import { useAuth } from "../contexts/auth.context";
import { useToast } from "../contexts/toast.context";
import { toApiError } from "../helpers/api-error.helper";
import type { Team } from "../types/team.types";

/** Ids of the current user's favorite teams plus a toggle; empty for guests. */
export function useFavorites() {
  const { user, isAdmin } = useAuth();
  const toast = useToast();
  const [ids, setIds] = useState<Set<number>>(new Set());
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    if (!user) {
      setIds(new Set());
      return;
    }
    favoritesApi
      .list()
      .then((teams) => setIds(new Set(teams.map((t) => t.id))))
      .catch((error) => toast.error(`Could not load your favorites: ${toApiError(error).message}`));
  }, [user, toast]);

  const toggle = useCallback(
    async (team: Pick<Team, "id" | "name">) => {
      setBusyId(team.id);
      const isFavorite = ids.has(team.id);
      try {
        if (isFavorite) {
          await favoritesApi.remove(team.id);
          toast.success(`${team.name} removed from your teams`);
        } else {
          await favoritesApi.add(team.id);
          toast.success(`${team.name} added to your teams`);
        }
        setIds((current) => {
          const next = new Set(current);
          if (isFavorite) next.delete(team.id);
          else next.add(team.id);
          return next;
        });
      } catch (error) {
        toast.error(toApiError(error).message);
      } finally {
        setBusyId(null);
      }
    },
    [ids, toast],
  );

  return { ids, toggle, busyId, enabled: user !== null && !isAdmin };
}
