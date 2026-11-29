import { useState } from "react";
import { Link } from "react-router-dom";

import { favoritesApi } from "../../api/favorites.api";
import { EmptyState } from "../../components/empty-state";
import { ErrorAlert } from "../../components/error-alert";
import { PageHeader } from "../../components/page-header";
import { Spinner } from "../../components/spinner";
import { TeamCrest } from "../../components/team-crest";
import { ROUTES } from "../../constants/routes.constants";
import { useAuth } from "../../contexts/auth.context";
import { useToast } from "../../contexts/toast.context";
import { toApiError } from "../../helpers/api-error.helper";
import { useFetch } from "../../hooks/use-fetch.hook";
import type { Team } from "../../types/team.types";
import styles from "./favorites.module.css";

export function FavoritesPage() {
  const { user } = useAuth();
  const toast = useToast();
  const favorites = useFetch(() => favoritesApi.list(), []);
  const [busyId, setBusyId] = useState<number | null>(null);

  const handleRemove = async (team: Team) => {
    setBusyId(team.id);
    try {
      await favoritesApi.remove(team.id);
      toast.success(`${team.name} removed from your teams`);
      favorites.reload();
    } catch (error) {
      toast.error(toApiError(error).message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section>
      <PageHeader title="My teams" description={`Teams followed by ${user?.full_name ?? "you"}.`} />

      <ErrorAlert error={favorites.error} onRetry={favorites.reload} />

      {favorites.loading && !favorites.data ? (
        <Spinner />
      ) : favorites.data && favorites.data.length === 0 ? (
        <EmptyState>
          You are not following any teams yet. Open <Link to={ROUTES.teams}>Teams</Link> and tap ☆ next to a team.
        </EmptyState>
      ) : (
        <div className={styles.cards}>
          {favorites.data?.map((team) => (
            <article key={team.id} className={styles.card}>
              <TeamCrest name={team.name} size="small" />
              <div className={styles.body}>
                <h3 className={styles.title}>
                  <Link to={ROUTES.team(team.id)}>{team.name}</Link>
                </h3>
                <p className="muted">
                  {team.city} · {team.league_name}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-small btn-ghost"
                disabled={busyId === team.id}
                onClick={() => handleRemove(team)}
              >
                Unfollow
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
