import { useCallback, type FC } from 'react';
import { Link } from 'react-router-dom';
import { gamesApi } from '../../api/games.api';
import { venuesApi } from '../../api/venues.api';
import { EmptyState } from '../../components/empty-state';
import { ErrorAlert } from '../../components/error-alert';
import { PageHeader } from '../../components/page-header';
import { Spinner } from '../../components/spinner';
import { SPORTS } from '../../constants/game.constants';
import { ROUTES } from '../../constants/routes.constants';
import { useAuth } from '../../contexts/auth.context';
import { useDocumentTitle } from '../../hooks/use-document-title.hook';
import { useFetch } from '../../hooks/use-fetch.hook';
import type { Game } from '../../types/game.types';
import { GameCard } from '../../widgets/game-card';
import styles from './home.module.css';

const HOME_GAMES_COUNT = 6;

type HomeData = Readonly<{
    games: ReadonlyArray<Game>;
    gamesTotal: number;
    venuesTotal: number;
}>;

export const HomePage: FC = () => {
    const { user } = useAuth();
    useDocumentTitle(null);

    const load = useCallback(
        (): Promise<HomeData> =>
            Promise.all([
                gamesApi.list({ available: true, size: HOME_GAMES_COUNT }),
                venuesApi.list({ size: 1 }),
            ]).then(
                ([games, venues]): HomeData => ({
                    games: games.items,
                    gamesTotal: games.total,
                    venuesTotal: venues.total,
                }),
            ),
        [],
    );
    const home = useFetch(load);

    return (
        <section>
            <div className={styles.hero}>
                <div className={styles.heroText}>
                    <h1>
                        {user
                            ? `Ready for a game, ${user.full_name.split(' ')[0]}?`
                            : 'Short of players? Looking for a game?'}
                    </h1>
                    <p>
                        PickUp brings people together for pickup football,
                        basketball and volleyball. Find a game nearby, take a
                        spot, or organize your own and let players come to you.
                    </p>
                    <div className={styles.heroActions}>
                        <Link to={ROUTES.GAMES} className="btn btn-accent">
                            Find a game
                        </Link>
                        <Link
                            to={user ? ROUTES.GAME_NEW : ROUTES.REGISTER}
                            className="btn"
                        >
                            {user ? 'Organize a game' : 'Create a free account'}
                        </Link>
                    </div>
                </div>
                <div className={styles.sports} aria-hidden="true">
                    {SPORTS.map(
                        (sport) => (
                            <span key={sport.value}>{sport.icon}</span>
                        ),
                    )}
                </div>
            </div>

            <div className={styles.stats}>
                <Link
                    to={`${ROUTES.GAMES}?available=true`}
                    className={styles.stat}
                >
                    <span className={styles.statValue}>
                        {home.data?.gamesTotal ?? '–'}
                    </span>
                    <span className={styles.statLabel}>
                        games with free spots
                    </span>
                </Link>
                <Link to={ROUTES.VENUES} className={styles.stat}>
                    <span className={styles.statValue}>
                        {home.data?.venuesTotal ?? '–'}
                    </span>
                    <span className={styles.statLabel}>venues</span>
                </Link>
                <div className={styles.stat}>
                    <span className={styles.statValue}>3</span>
                    <span className={styles.statLabel}>sports</span>
                </div>
            </div>

            <PageHeader
                level={2}
                title="Next games with free spots"
                actions={
                    <Link to={ROUTES.GAMES} className="btn btn-small">
                        All games →
                    </Link>
                }
            />

            <ErrorAlert error={home.error} onRetry={home.reload} />

            {home.loading && !home.data ? (
                <Spinner />
            ) : home.data && home.data.games.length === 0 ? (
                <EmptyState
                    icon="🏟"
                    title="No open games right now"
                    action={
                        <Link
                            to={user ? ROUTES.GAME_NEW : ROUTES.REGISTER}
                            className="btn btn-primary"
                        >
                            {user
                                ? 'Organize the first one'
                                : 'Sign up to organize one'}
                        </Link>
                    }
                >
                    Be the one who gets people together.
                </EmptyState>
            ) : (
                <div className="card-grid">
                    {home.data?.games.map(
                        (game) => (
                            <GameCard key={game.id} game={game} />
                        ),
                    )}
                </div>
            )}
        </section>
    );
};
