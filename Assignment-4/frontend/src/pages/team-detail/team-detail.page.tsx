import { useState } from "react";
import { Link, useParams } from "react-router-dom";

import { playersApi } from "../../api/players.api";
import { teamsApi } from "../../api/teams.api";
import { EmptyState } from "../../components/empty-state";
import { ErrorAlert } from "../../components/error-alert";
import { FavoriteButton } from "../../components/favorite-button";
import { Modal } from "../../components/modal";
import { PageHeader } from "../../components/page-header";
import { PositionBadge } from "../../components/position-badge";
import { ShirtNumber } from "../../components/shirt-number";
import { Spinner } from "../../components/spinner";
import { TeamCrest } from "../../components/team-crest";
import { ROUTES } from "../../constants/routes.constants";
import { useAuth } from "../../contexts/auth.context";
import { useToast } from "../../contexts/toast.context";
import { toApiError } from "../../helpers/api-error.helper";
import { useFavorites } from "../../hooks/use-favorites.hook";
import { useFetch } from "../../hooks/use-fetch.hook";
import type { Player, PlayerInput } from "../../types/player.types";
import { PlayerForm } from "../../widgets/player-form";
import styles from "./team-detail.module.css";

type Editing = { mode: "create" } | { mode: "edit"; player: Player } | null;

export function TeamDetailPage() {
  const teamId = Number(useParams().teamId);
  const { isAdmin } = useAuth();
  const toast = useToast();
  const favorites = useFavorites();
  const [editing, setEditing] = useState<Editing>(null);

  const team = useFetch(() => teamsApi.get(teamId), [teamId]);
  const players = useFetch(() => teamsApi.players(teamId), [teamId]);

  if (!Number.isInteger(teamId) || teamId < 1) {
    return <ErrorAlert error="This team address is not valid." />;
  }

  if (team.loading && !team.data) return <Spinner />;

  if (team.error && !team.data) {
    return (
      <section>
        <ErrorAlert error={team.error} onRetry={team.reload} />
        <Link to={ROUTES.teams}>← Back to teams</Link>
      </section>
    );
  }

  if (!team.data) return null;
  const current = team.data;

  const handleSave = async (data: PlayerInput) => {
    if (editing?.mode === "edit") {
      await playersApi.update(editing.player.id, data);
      toast.success("Player updated");
    } else {
      await teamsApi.addPlayer(current.id, data);
      toast.success("Player added");
    }
    setEditing(null);
    players.reload();
  };

  const handleDelete = async (player: Player) => {
    if (!window.confirm(`Remove ${player.name} from ${current.name}?`)) return;
    try {
      await playersApi.remove(player.id);
      toast.success("Player deleted");
      players.reload();
    } catch (error) {
      toast.error(toApiError(error).message);
    }
  };

  return (
    <section>
      <Link to={ROUTES.teams} className={styles.backLink}>
        ← All teams
      </Link>

      <div className={styles.hero}>
        <TeamCrest name={current.name} />
        <div className={styles.heroText}>
          <h1>{current.name}</h1>
          <p className="muted">
            {current.city}
            {current.founded_year ? ` · founded ${current.founded_year}` : ""} ·{" "}
            <Link to={`${ROUTES.teams}?league_id=${current.league_id}`}>{current.league_name}</Link>
          </p>
        </div>
        {favorites.enabled && (
          <FavoriteButton
            withLabel
            active={favorites.ids.has(current.id)}
            busy={favorites.busyId === current.id}
            onClick={() => favorites.toggle(current)}
          />
        )}
      </div>

      <PageHeader
        level={2}
        title="Squad"
        actions={
          isAdmin && (
            <button type="button" className="btn btn-primary" onClick={() => setEditing({ mode: "create" })}>
              + Add player
            </button>
          )
        }
      />

      <ErrorAlert error={players.error} onRetry={players.reload} />

      {players.loading && !players.data ? (
        <Spinner />
      ) : players.data && players.data.length === 0 ? (
        <EmptyState>This team has no players yet.</EmptyState>
      ) : players.data ? (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th className="col-narrow">#</th>
                <th>Name</th>
                <th>Position</th>
                <th>Age</th>
                {isAdmin && <th className="col-actions">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {players.data.map((player) => (
                <tr key={player.id}>
                  <td className="col-narrow">
                    <ShirtNumber number={player.shirt_number} />
                  </td>
                  <td className="strong">{player.name}</td>
                  <td>
                    <PositionBadge position={player.position} withLabel />
                  </td>
                  <td>{player.age}</td>
                  {isAdmin && (
                    <td className="col-actions">
                      <button type="button" className="btn btn-small" onClick={() => setEditing({ mode: "edit", player })}>
                        Edit
                      </button>
                      <button type="button" className="btn btn-small btn-danger" onClick={() => handleDelete(player)}>
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {editing && (
        <Modal title={editing.mode === "edit" ? "Edit player" : "Add player"} onClose={() => setEditing(null)}>
          <PlayerForm
            initial={editing.mode === "edit" ? editing.player : undefined}
            teamName={current.name}
            onSubmit={handleSave}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}
    </section>
  );
}
