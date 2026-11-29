import { useCallback, useState } from "react";
import { Link } from "react-router-dom";

import { leaguesApi } from "../../api/leagues.api";
import { teamsApi } from "../../api/teams.api";
import { EmptyState } from "../../components/empty-state";
import { ErrorAlert } from "../../components/error-alert";
import { FavoriteButton } from "../../components/favorite-button";
import { FilterBar } from "../../components/filter-bar";
import { FilterField } from "../../components/filter-field";
import { Modal } from "../../components/modal";
import { PageHeader } from "../../components/page-header";
import { Pagination } from "../../components/pagination";
import { SearchInput } from "../../components/search-input";
import { Spinner } from "../../components/spinner";
import { DEFAULT_PAGE_SIZE } from "../../constants/pagination.constants";
import { ROUTES } from "../../constants/routes.constants";
import { useAuth } from "../../contexts/auth.context";
import { useToast } from "../../contexts/toast.context";
import { toApiError } from "../../helpers/api-error.helper";
import { useEmptyPageFallback } from "../../hooks/use-empty-page-fallback.hook";
import { useFavorites } from "../../hooks/use-favorites.hook";
import { useFetch } from "../../hooks/use-fetch.hook";
import { useQueryParams } from "../../hooks/use-query-params.hook";
import type { Team, TeamInput } from "../../types/team.types";
import { cn } from "../../utils/class-names.util";
import { TeamForm } from "../../widgets/team-form";

type Editing = { mode: "create" } | { mode: "edit"; team: Team } | null;

export function TeamsPage() {
  const { isAdmin } = useAuth();
  const toast = useToast();
  const favorites = useFavorites();
  const { getString, getNumber, update, page } = useQueryParams();
  const search = getString("search");
  const leagueId = getNumber("league_id");
  const [editing, setEditing] = useState<Editing>(null);

  const leagues = useFetch(() => leaguesApi.all(), []);
  const teams = useFetch(
    () => teamsApi.list({ search, league_id: leagueId, page, size: DEFAULT_PAGE_SIZE }),
    [search, leagueId, page],
  );
  const goToPage = useCallback((p: number) => update({ page: p }), [update]);
  useEmptyPageFallback(teams.data, page, goToPage);

  const handleSave = async (data: TeamInput) => {
    if (editing?.mode === "edit") {
      await teamsApi.update(editing.team.id, data);
      toast.success("Team updated");
    } else {
      await teamsApi.create(data);
      toast.success("Team created");
    }
    setEditing(null);
    teams.reload();
  };

  const handleDelete = async (team: Team) => {
    if (!window.confirm(`Delete "${team.name}" and all its players?`)) return;
    try {
      await teamsApi.remove(team.id);
      toast.success("Team deleted");
      teams.reload();
    } catch (error) {
      toast.error(toApiError(error).message);
    }
  };

  return (
    <section>
      <PageHeader
        title="Teams"
        description={favorites.enabled ? "Tap the star to follow a team." : "Log in as regular user to follow your favorite teams."}
        actions={
          isAdmin && (
            <button type="button" className="btn btn-primary" onClick={() => setEditing({ mode: "create" })}>
              + New team
            </button>
          )
        }
      />

      <FilterBar>
        <SearchInput label="Search" placeholder="Team name or city…" value={search} onSearch={(v) => update({ search: v })} />
        <FilterField label="League">
          <select value={leagueId ?? ""} onChange={(e) => update({ league_id: e.target.value })}>
            <option value="">All leagues</option>
            {leagues.data?.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </FilterField>
      </FilterBar>

      <ErrorAlert error={teams.error} onRetry={teams.reload} />

      {teams.loading && !teams.data ? (
        <Spinner />
      ) : teams.data && teams.data.items.length === 0 ? (
        <EmptyState>No teams match your filters.</EmptyState>
      ) : teams.data ? (
        <div className={cn("table-wrap", teams.loading && "is-loading")}>
          <table className="table">
            <thead>
              <tr>
                {favorites.enabled && <th className="col-narrow" aria-label="Favorite" />}
                <th>Team</th>
                <th>City</th>
                <th>Founded</th>
                <th>League</th>
                {isAdmin && <th className="col-actions">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {teams.data.items.map((team) => (
                <tr key={team.id}>
                  {favorites.enabled && (
                    <td className="col-narrow">
                      <FavoriteButton
                        active={favorites.ids.has(team.id)}
                        busy={favorites.busyId === team.id}
                        onClick={() => favorites.toggle(team)}
                      />
                    </td>
                  )}
                  <td className="strong">
                    <Link to={ROUTES.team(team.id)}>{team.name}</Link>
                  </td>
                  <td>{team.city}</td>
                  <td>{team.founded_year ?? "—"}</td>
                  <td>{team.league_name}</td>
                  {isAdmin && (
                    <td className="col-actions">
                      <button type="button" className="btn btn-small" onClick={() => setEditing({ mode: "edit", team })}>
                        Edit
                      </button>
                      <button type="button" className="btn btn-small btn-danger" onClick={() => handleDelete(team)}>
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

      {teams.data && (
        <Pagination page={teams.data.page} pages={teams.data.pages} total={teams.data.total} onChange={goToPage} />
      )}

      {editing && (
        <Modal title={editing.mode === "edit" ? "Edit team" : "New team"} onClose={() => setEditing(null)}>
          <TeamForm
            initial={editing.mode === "edit" ? editing.team : undefined}
            defaultLeagueId={leagueId}
            onSubmit={handleSave}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}
    </section>
  );
}
