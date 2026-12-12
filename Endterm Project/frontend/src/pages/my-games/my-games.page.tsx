import { useCallback, useMemo, type FC } from 'react';
import { Link } from 'react-router-dom';
import { usersApi } from '../../api/users.api';
import { EmptyState } from '../../components/empty-state';
import { ErrorAlert } from '../../components/error-alert';
import { PageHeader } from '../../components/page-header';
import { Pagination } from '../../components/pagination';
import { Spinner } from '../../components/spinner';
import { Tabs, type TabOption } from '../../components/tabs';
import { GAME_WHEN_OPTIONS } from '../../constants/game.constants';
import { DEFAULT_PAGE_SIZE } from '../../constants/pagination.constants';
import { ROUTES } from '../../constants/routes.constants';
import { useDocumentTitle } from '../../hooks/use-document-title.hook';
import { useEmptyPageFallback } from '../../hooks/use-empty-page-fallback.hook';
import { useFetch } from '../../hooks/use-fetch.hook';
import { useQueryParams } from '../../hooks/use-query-params.hook';
import type { Game, GameWhen, MyGamesRole } from '../../types/game.types';
import type { Page } from '../../types/page.types';
import { GameCard } from '../../widgets/game-card';
import styles from './my-games.module.css';

const ROLE_TABS: ReadonlyArray<TabOption> = [
    { value: 'player', label: "Games I've joined" },
    { value: 'organizer', label: 'Games I organize' },
];

const WHEN_TABS: ReadonlyArray<TabOption> = GAME_WHEN_OPTIONS;

export const MyGamesPage: FC = () => {
    const { getString, update, page } = useQueryParams();
    useDocumentTitle('My games');

    const role: MyGamesRole =
        getString('role') === 'organizer' ? 'organizer' : 'player';
    const when: GameWhen = getString('when') === 'past' ? 'past' : 'upcoming';

    const filters = useMemo(
        (): Readonly<{
            role: MyGamesRole;
            when: GameWhen;
            page: number;
            size: number;
        }> => ({
            role,
            when,
            page,
            size: DEFAULT_PAGE_SIZE,
        }),
        [role, when, page],
    );
    const load = useCallback(
        (): Promise<Page<Game>> => usersApi.myGames(filters),
        [filters],
    );
    const games = useFetch(load);

    const goToPage = useCallback(
        (p: number): void => update({ page: p }),
        [update],
    );
    useEmptyPageFallback(games.data, page, goToPage);

    const changeRole = useCallback(
        (value: string): void => update({ role: value }),
        [update],
    );
    const changeWhen = useCallback(
        (value: string): void => update({ when: value }),
        [update],
    );

    const emptyText =
        role === 'organizer'
            ? when === 'upcoming'
                ? "You aren't organizing any upcoming games."
                : "You haven't organized any games yet."
            : when === 'upcoming'
                ? "You haven't joined any upcoming games."
                : 'No past games yet.';

    return (
        <section>
            <PageHeader
                title="My games"
                description="Games you play in and games you organize."
                actions={
                    <Link to={ROUTES.GAME_NEW} className="btn btn-primary">
                        + Organize a game
                    </Link>
                }
            />

            <div className={styles.tabs}>
                <Tabs
                    label="Role"
                    options={ROLE_TABS}
                    value={role}
                    onChange={changeRole}
                />
                <Tabs
                    label="Time"
                    options={WHEN_TABS}
                    value={when}
                    onChange={changeWhen}
                />
            </div>

            <ErrorAlert error={games.error} onRetry={games.reload} />

            {games.loading && !games.data ? (
                <Spinner />
            ) : games.data && games.data.items.length === 0 ? (
                <EmptyState
                    icon="📅"
                    title={emptyText}
                    action={
                        <Link
                            to={
                                role === 'organizer'
                                    ? ROUTES.GAME_NEW
                                    : ROUTES.GAMES
                            }
                            className="btn btn-primary"
                        >
                            {role === 'organizer'
                                ? 'Organize a game'
                                : 'Find a game'}
                        </Link>
                    }
                />
            ) : (
                <div className="card-grid">
                    {games.data?.items.map(
                        (game) => (
                            <GameCard key={game.id} game={game} />
                        ),
                    )}
                </div>
            )}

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
