import { useCallback, useMemo, type FC } from 'react';
import { Link } from 'react-router-dom';
import { gamesApi } from '../../api/games.api';
import { EmptyState } from '../../components/empty-state';
import { ErrorAlert } from '../../components/error-alert';
import { PageHeader } from '../../components/page-header';
import { Pagination } from '../../components/pagination';
import { Spinner } from '../../components/spinner';
import {
    DEFAULT_GAME_SORT_KEY,
    GAME_SORT_OPTIONS,
} from '../../constants/game.constants';
import { DEFAULT_PAGE_SIZE } from '../../constants/pagination.constants';
import { ROUTES } from '../../constants/routes.constants';
import { useAuth } from '../../contexts/auth.context';
import { useDocumentTitle } from '../../hooks/use-document-title.hook';
import { useEmptyPageFallback } from '../../hooks/use-empty-page-fallback.hook';
import { useFetch } from '../../hooks/use-fetch.hook';
import { useQueryParams } from '../../hooks/use-query-params.hook';
import type {
    Game,
    GameFilters,
    GameLevel,
    GameWhen,
    Sport,
} from '../../types/game.types';
import type { Page } from '../../types/page.types';
import { cn } from '../../utils/class-names.util';
import { dayBoundaryIso } from '../../utils/date.util';
import { GameCard } from '../../widgets/game-card';
import {
    GameFilters as GameFiltersPanel,
    type GameFilterValues,
} from '../../widgets/game-filters';
import styles from './games.module.css';

const FILTER_KEYS = [
    'search',
    'sport',
    'level',
    'when',
    'from',
    'to',
    'available',
    'sort',
] as const;

export const GamesPage: FC = () => {
    const { user } = useAuth();
    const { getString, getBoolean, update, page } = useQueryParams();
    useDocumentTitle('Find games');

    const values = useMemo(
        (): GameFilterValues => ({
            search: getString('search'),
            sport: getString('sport'),
            level: getString('level'),
            when: getString('when') || 'upcoming',
            dateFrom: getString('from'),
            dateTo: getString('to'),
            available: getBoolean('available'),
            sortKey: getString('sort') || DEFAULT_GAME_SORT_KEY,
        }),
        [getString, getBoolean],
    );

    const filters = useMemo((): GameFilters => {
        const sortOption =
            GAME_SORT_OPTIONS.find(
                (option): boolean => option.key === values.sortKey,
            ) ?? GAME_SORT_OPTIONS[0];
        return {
            search: values.search,
            sport: values.sport as Sport | '',
            level: values.level as GameLevel | '',
            when: values.when as GameWhen,
            starts_after: dayBoundaryIso(values.dateFrom, 'start'),
            starts_before: dayBoundaryIso(values.dateTo, 'end'),
            available: values.available,
            sort: sortOption.sort,
            order: sortOption.order,
            page,
            size: DEFAULT_PAGE_SIZE,
        };
    }, [values, page]);

    const load = useCallback(
        (): Promise<Page<Game>> => gamesApi.list(filters),
        [filters],
    );
    const games = useFetch(load);

    const goToPage = useCallback(
        (p: number): void => update({ page: p }),
        [update],
    );
    useEmptyPageFallback(games.data, page, goToPage);

    const hasActiveFilters = Boolean(
        values.search ||
        values.sport ||
        values.level ||
        values.dateFrom ||
        values.dateTo ||
        values.available ||
        values.when !== 'upcoming' ||
        values.sortKey !== DEFAULT_GAME_SORT_KEY,
    );

    const resetFilters = useCallback((): void => {
        update(
            Object.fromEntries(
                FILTER_KEYS.map((key): [string, null] => [key, null]),
            ),
        );
    }, [update]);

    return (
        <section>
            <PageHeader
                title="Find a game"
                description="Pickup games in your city. Filter by sport, level and date, then take a spot."
                actions={
                    user ? (
                        <Link to={ROUTES.GAME_NEW} className="btn btn-primary">
                            + Organize a game
                        </Link>
                    ) : (
                        <Link to={ROUTES.REGISTER} className="btn btn-primary">
                            Sign up to join games
                        </Link>
                    )
                }
            />

            <GameFiltersPanel
                values={values}
                hasActiveFilters={hasActiveFilters}
                onChange={update}
                onReset={resetFilters}
            />

            <ErrorAlert error={games.error} onRetry={games.reload} />

            {games.loading && !games.data ? (
                <Spinner />
            ) : games.data && games.data.items.length === 0 ? (
                <EmptyState
                    title="No games match your filters"
                    action={
                        hasActiveFilters ? (
                            <button
                                type="button"
                                className="btn"
                                onClick={resetFilters}
                            >
                                Reset filters
                            </button>
                        ) : user ? (
                            <Link
                                to={ROUTES.GAME_NEW}
                                className="btn btn-primary"
                            >
                                Organize a game
                            </Link>
                        ) : undefined
                    }
                >
                    Try another date or sport, or organize a game yourself.
                </EmptyState>
            ) : games.data ? (
                <div
                    className={cn('card-grid', games.loading && styles.loading)}
                >
                    {games.data.items.map(
                        (game) => (
                            <GameCard key={game.id} game={game} />
                        ),
                    )}
                </div>
            ) : null}

            {games.data && (
                <Pagination
                    page={games.data.page}
                    pages={games.data.pages}
                    total={games.data.total}
                    onChange={goToPage}
                />
            )}
        </section>
    );
};
