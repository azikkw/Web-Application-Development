import { useCallback, useState } from "react";
import { Link } from "react-router-dom";

import { leaguesApi } from "../../api/leagues.api";
import { EmptyState } from "../../components/empty-state";
import { ErrorAlert } from "../../components/error-alert";
import { FilterBar } from "../../components/filter-bar";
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
import { useFetch } from "../../hooks/use-fetch.hook";
import { useQueryParams } from "../../hooks/use-query-params.hook";
import type { League, LeagueInput } from "../../types/league.types";
import { cn } from "../../utils/class-names.util";
import { LeagueForm } from "../../widgets/league-form";

type Editing = { mode: "create" } | { mode: "edit"; league: League } | null;

export function LeaguesPage() {
  const { isAdmin } = useAuth();
  const toast = useToast();
  const { getString, update, page } = useQueryParams();
  const search = getString("search");
  const country = getString("country");
  const [editing, setEditing] = useState<Editing>(null);

  const leagues = useFetch(
    () => leaguesApi.list({ search, country, page, size: DEFAULT_PAGE_SIZE }),
    [search, country, page],
  );
  const goToPage = useCallback((p: number) => update({ page: p }), [update]);
  useEmptyPageFallback(leagues.data, page, goToPage);

  const handleSave = async (data: LeagueInput) => {
    if (editing?.mode === "edit") {
      await leaguesApi.update(editing.league.id, data);
      toast.success("League updated");
    } else {
      await leaguesApi.create(data);
      toast.success("League created");
    }
    setEditing(null);
    leagues.reload();
  };

  const handleDelete = async (league: League) => {
    if (!window.confirm(`Delete "${league.name}"? All its teams and players will be deleted too.`)) return;
    try {
      await leaguesApi.remove(league.id);
      toast.success("League deleted");
      leagues.reload();
    } catch (error) {
      toast.error(toApiError(error).message);
    }
  };

  return (
    <section>
      <PageHeader
        title="Leagues"
        description="Football competitions and the countries they are played in."
        actions={
          isAdmin && (
            <button type="button" className="btn btn-primary" onClick={() => setEditing({ mode: "create" })}>
              + New league
            </button>
          )
        }
      />

      <FilterBar>
        <SearchInput label="Search" placeholder="League name…" value={search} onSearch={(v) => update({ search: v })} />
        <SearchInput label="Country" placeholder="e.g. Spain" value={country} onSearch={(v) => update({ country: v })} />
      </FilterBar>

      <ErrorAlert error={leagues.error} onRetry={leagues.reload} />

      {leagues.loading && !leagues.data ? (
        <Spinner />
      ) : leagues.data && leagues.data.items.length === 0 ? (
        <EmptyState>No leagues match your filters.</EmptyState>
      ) : leagues.data ? (
        <div className={cn("table-wrap", leagues.loading && "is-loading")}>
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Country</th>
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {leagues.data.items.map((league) => (
                <tr key={league.id}>
                  <td className="strong">{league.name}</td>
                  <td>{league.country}</td>
                  <td className="col-actions">
                    <Link className="btn btn-small btn-ghost" to={`${ROUTES.teams}?league_id=${league.id}`}>
                      Teams →
                    </Link>
                    {isAdmin && (
                      <>
                        <button type="button" className="btn btn-small" onClick={() => setEditing({ mode: "edit", league })}>
                          Edit
                        </button>
                        <button type="button" className="btn btn-small btn-danger" onClick={() => handleDelete(league)}>
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {leagues.data && (
        <Pagination page={leagues.data.page} pages={leagues.data.pages} total={leagues.data.total} onChange={goToPage} />
      )}

      {editing && (
        <Modal title={editing.mode === "edit" ? "Edit league" : "New league"} onClose={() => setEditing(null)}>
          <LeagueForm
            initial={editing.mode === "edit" ? editing.league : undefined}
            onSubmit={handleSave}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}
    </section>
  );
}
