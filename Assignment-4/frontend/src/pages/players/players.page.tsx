import { useCallback, useState } from "react";
import { Link } from "react-router-dom";

import { leaguesApi } from "../../api/leagues.api";
import { playersApi } from "../../api/players.api";
import { teamsApi } from "../../api/teams.api";
import { EmptyState } from "../../components/empty-state";
import { ErrorAlert } from "../../components/error-alert";
import { FilterBar } from "../../components/filter-bar";
import { FilterField } from "../../components/filter-field";
import { Modal } from "../../components/modal";
import { PageHeader } from "../../components/page-header";
import { Pagination } from "../../components/pagination";
import { PositionBadge } from "../../components/position-badge";
import { SearchInput } from "../../components/search-input";
import { ShirtNumber } from "../../components/shirt-number";
import { Spinner } from "../../components/spinner";
import { DEFAULT_PAGE_SIZE } from "../../constants/pagination.constants";
import { AGE_FILTER_OPTIONS, POSITIONS } from "../../constants/player.constants";
import { ROUTES } from "../../constants/routes.constants";
import { useAuth } from "../../contexts/auth.context";
import { useToast } from "../../contexts/toast.context";
import { toApiError } from "../../helpers/api-error.helper";
import { useEmptyPageFallback } from "../../hooks/use-empty-page-fallback.hook";
import { useFetch } from "../../hooks/use-fetch.hook";
import { useQueryParams } from "../../hooks/use-query-params.hook";
import type { Player, PlayerInput, Position } from "../../types/player.types";
import { cn } from "../../utils/class-names.util";
import { PlayerForm } from "../../widgets/player-form";

const FILTER_KEYS = ["search", "position", "league_id", "team_id", "min_age", "max_age"] as const;

export function PlayersPage() {
  const { isAdmin } = useAuth();
  const toast = useToast();
  const { getString, getNumber, update, page } = useQueryParams();
  const search = getString("search");
  const position = getString("position") as Position | "";
  const leagueId = getNumber("league_id");
  const teamId = getNumber("team_id");
  const minAge = getNumber("min_age");
  const maxAge = getNumber("max_age");
  const [editing, setEditing] = useState<Player | null>(null);

  const leagues = useFetch(() => leaguesApi.all(), []);
  const teams = useFetch(() => (leagueId ? leaguesApi.teams(leagueId) : teamsApi.all()), [leagueId]);
  const players = useFetch(
    () =>
      playersApi.list({
        search,
        position,
        league_id: leagueId,
        team_id: teamId,
        min_age: minAge,
        max_age: maxAge,
        page,
        size: DEFAULT_PAGE_SIZE,
      }),
    [search, position, leagueId, teamId, minAge, maxAge, page],
  );
  const goToPage = useCallback((p: number) => update({ page: p }), [update]);
  useEmptyPageFallback(players.data, page, goToPage);

  const handleSave = async (data: PlayerInput) => {
    if (!editing) return;
    await playersApi.update(editing.id, data);
    toast.success("Player updated");
    setEditing(null);
    players.reload();
  };

  const handleDelete = async (player: Player) => {
    if (!window.confirm(`Delete ${player.name}?`)) return;
    try {
      await playersApi.remove(player.id);
      toast.success("Player deleted");
      players.reload();
    } catch (error) {
      toast.error(toApiError(error).message);
    }
  };

  const hasFilters = Boolean(search || position || leagueId || teamId || minAge || maxAge);
  const resetFilters = () => update(Object.fromEntries(FILTER_KEYS.map((key) => [key, null])));

  return (
    <section>
      <PageHeader
        title="Players"
        description={
          <>
            Search all players and narrow them down by league, team, position or age.
            {isAdmin && " New players are added from a team's page."}
          </>
        }
      />

      <FilterBar>
        <SearchInput label="Search" placeholder="Player name…" value={search} onSearch={(v) => update({ search: v })} />
        <FilterField label="League">
          <select value={leagueId ?? ""} onChange={(e) => update({ league_id: e.target.value, team_id: null })}>
            <option value="">All leagues</option>
            {leagues.data?.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </FilterField>
        <FilterField label="Team">
          <select value={teamId ?? ""} onChange={(e) => update({ team_id: e.target.value })}>
            <option value="">All teams</option>
            {teams.data?.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </FilterField>
        <FilterField label="Position">
          <select value={position} onChange={(e) => update({ position: e.target.value })}>
            <option value="">Any</option>
            {POSITIONS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </FilterField>
        <FilterField label="Age from" narrow>
          <select value={minAge ?? ""} onChange={(e) => update({ min_age: e.target.value })}>
            <option value="">Any</option>
            {AGE_FILTER_OPTIONS.map((age) => (
              <option key={age} value={age}>
                {age}
              </option>
            ))}
          </select>
        </FilterField>
        <FilterField label="Age to" narrow>
          <select value={maxAge ?? ""} onChange={(e) => update({ max_age: e.target.value })}>
            <option value="">Any</option>
            {AGE_FILTER_OPTIONS.map((age) => (
              <option key={age} value={age}>
                {age}
              </option>
            ))}
          </select>
        </FilterField>
        {hasFilters && (
          <button type="button" className="btn btn-small btn-ghost" onClick={resetFilters}>
            Reset filters
          </button>
        )}
      </FilterBar>

      <ErrorAlert error={players.error} onRetry={players.reload} />

      {players.loading && !players.data ? (
        <Spinner />
      ) : players.data && players.data.items.length === 0 ? (
        <EmptyState>No players match your filters.</EmptyState>
      ) : players.data ? (
        <div className={cn("table-wrap", players.loading && "is-loading")}>
          <table className="table">
            <thead>
              <tr>
                <th className="col-narrow">#</th>
                <th>Name</th>
                <th>Position</th>
                <th>Age</th>
                <th>Team</th>
                {isAdmin && <th className="col-actions">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {players.data.items.map((player) => (
                <tr key={player.id}>
                  <td className="col-narrow">
                    <ShirtNumber number={player.shirt_number} />
                  </td>
                  <td className="strong">{player.name}</td>
                  <td>
                    <PositionBadge position={player.position} withLabel />
                  </td>
                  <td>{player.age}</td>
                  <td>
                    <Link to={ROUTES.team(player.team_id)}>{player.team_name}</Link>
                  </td>
                  {isAdmin && (
                    <td className="col-actions">
                      <button type="button" className="btn btn-small" onClick={() => setEditing(player)}>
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

      {players.data && (
        <Pagination page={players.data.page} pages={players.data.pages} total={players.data.total} onChange={goToPage} />
      )}

      {editing && (
        <Modal title="Edit player" onClose={() => setEditing(null)}>
          <PlayerForm initial={editing} teamName={editing.team_name} onSubmit={handleSave} onCancel={() => setEditing(null)} />
        </Modal>
      )}
    </section>
  );
}
