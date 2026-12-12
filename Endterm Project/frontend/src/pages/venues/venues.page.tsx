import {
    useCallback,
    useMemo,
    useState,
    type ChangeEvent,
    type FC,
} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { venuesApi } from '../../api/venues.api';
import { EmptyState } from '../../components/empty-state';
import { ErrorAlert } from '../../components/error-alert';
import { FilterBar } from '../../components/filter-bar';
import { FilterField } from '../../components/filter-field';
import { Modal } from '../../components/modal';
import { PageHeader } from '../../components/page-header';
import { Pagination } from '../../components/pagination';
import { SearchInput } from '../../components/search-input';
import { Spinner } from '../../components/spinner';
import { DEFAULT_PAGE_SIZE } from '../../constants/pagination.constants';
import { ROUTES } from '../../constants/routes.constants';
import {
    DEFAULT_VENUE_SORT_KEY,
    SURFACES,
    VENUE_SORT_OPTIONS,
} from '../../constants/venue.constants';
import { useAuth } from '../../contexts/auth.context';
import { useToast } from '../../contexts/toast.context';
import { useDocumentTitle } from '../../hooks/use-document-title.hook';
import { useEmptyPageFallback } from '../../hooks/use-empty-page-fallback.hook';
import { useFetch } from '../../hooks/use-fetch.hook';
import { useQueryParams } from '../../hooks/use-query-params.hook';
import type { Page } from '../../types/page.types';
import type {
    Surface,
    Venue,
    VenueFilters,
    VenueInput,
} from '../../types/venue.types';
import { VenueCard } from '../../widgets/venue-card';
import { VenueForm } from '../../widgets/venue-form';

export const VenuesPage: FC = () => {
    const { user } = useAuth();
    const toast = useToast();
    const navigate = useNavigate();
    const { getString, update, page } = useQueryParams();
    const [adding, setAdding] = useState(false);
    useDocumentTitle('Venues');

    const search = getString('search');
    const surface = getString('surface');
    const sortKey = getString('sort') || DEFAULT_VENUE_SORT_KEY;

    const filters = useMemo((): VenueFilters => {
        const sortOption =
            VENUE_SORT_OPTIONS.find(
                (option): boolean => option.key === sortKey,
            ) ?? VENUE_SORT_OPTIONS[0];
        return {
            search,
            surface: surface as Surface | '',
            sort: sortOption.sort,
            order: sortOption.order,
            page,
            size: DEFAULT_PAGE_SIZE,
        };
    }, [search, surface, sortKey, page]);

    const load = useCallback(
        (): Promise<Page<Venue>> => venuesApi.list(filters),
        [filters],
    );
    const venues = useFetch(load);

    const goToPage = useCallback(
        (p: number): void => update({ page: p }),
        [update],
    );
    useEmptyPageFallback(venues.data, page, goToPage);

    const handleSearch = useCallback(
        (value: string): void => update({ search: value }),
        [update],
    );
    const handleSelect = useCallback(
        (event: ChangeEvent<HTMLSelectElement>): void =>
            update({ [event.target.name]: event.target.value }),
        [update],
    );
    const resetFilters = useCallback(
        (): void => update({ search: null, surface: null, sort: null }),
        [update],
    );

    const openAdd = useCallback((): void => setAdding(true), []);
    const closeAdd = useCallback((): void => setAdding(false), []);

    const handleCreate = useCallback(
        async (data: VenueInput): Promise<void> => {
            const venue = await venuesApi.create(data);
            toast.success('Venue added');
            setAdding(false);
            navigate(ROUTES.VENUE(venue.id));
        },
        [toast, navigate],
    );

    const hasActiveFilters = Boolean(
        search || surface || sortKey !== DEFAULT_VENUE_SORT_KEY,
    );

    return (
        <section>
            <PageHeader
                title="Venues"
                description="Pitches and courts where people play. Pick one to see its upcoming games."
                actions={
                    user ? (
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={openAdd}
                        >
                            + Add venue
                        </button>
                    ) : (
                        <Link
                            to={ROUTES.LOGIN}
                            state={{ from: ROUTES.VENUES }}
                            className="btn"
                        >
                            Log in to add a venue
                        </Link>
                    )
                }
            />

            <FilterBar>
                <SearchInput
                    label="Search"
                    placeholder="Name, address or district…"
                    value={search}
                    onSearch={handleSearch}
                />
                <FilterField label="Surface">
                    <select
                        name="surface"
                        value={surface}
                        onChange={handleSelect}
                    >
                        <option value="">Any surface</option>
                        {SURFACES.map(
                            (option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ),
                        )}
                    </select>
                </FilterField>
                <FilterField label="Sort by">
                    <select name="sort" value={sortKey} onChange={handleSelect}>
                        {VENUE_SORT_OPTIONS.map(
                            (option) => (
                                <option key={option.key} value={option.key}>
                                    {option.label}
                                </option>
                            ),
                        )}
                    </select>
                </FilterField>
                {hasActiveFilters && (
                    <button
                        type="button"
                        className="btn btn-small btn-ghost"
                        onClick={resetFilters}
                    >
                        Reset filters
                    </button>
                )}
            </FilterBar>

            <ErrorAlert error={venues.error} onRetry={venues.reload} />

            {venues.loading && !venues.data ? (
                <Spinner />
            ) : venues.data && venues.data.items.length === 0 ? (
                <EmptyState
                    icon="🏟"
                    title={
                        hasActiveFilters
                            ? 'No venues match your filters'
                            : 'No venues yet'
                    }
                    action={
                        user && !hasActiveFilters ? (
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={openAdd}
                            >
                                Add the first venue
                            </button>
                        ) : undefined
                    }
                >
                    {hasActiveFilters
                        ? 'Try a different search.'
                        : 'Add the pitch or court where you play, so games can be organized there.'}
                </EmptyState>
            ) : (
                <div className="card-grid">
                    {venues.data?.items.map(
                        (venue) => (
                            <VenueCard key={venue.id} venue={venue} />
                        ),
                    )}
                </div>
            )}

            {venues.data && (
                <Pagination
                    page={venues.data.page}
                    pages={venues.data.pages}
                    total={venues.data.total}
                    onChange={goToPage}
                />
            )}

            {adding && (
                <Modal title="Add a venue" onClose={closeAdd}>
                    <VenueForm onSubmit={handleCreate} onCancel={closeAdd} />
                </Modal>
            )}
        </section>
    );
};
