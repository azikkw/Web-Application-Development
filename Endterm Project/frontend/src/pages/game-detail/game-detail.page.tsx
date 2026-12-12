import {
    useCallback,
    useEffect,
    useRef,
    type FC,
} from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { gamesApi } from '../../api/games.api';
import { Avatar } from '../../components/avatar';
import { Badge } from '../../components/badge';
import { CapacityBar } from '../../components/capacity-bar';
import { ErrorAlert } from '../../components/error-alert';
import { Spinner } from '../../components/spinner';
import { ROUTES } from '../../constants/routes.constants';
import { useAuth } from '../../contexts/auth.context';
import {
    durationLabel,
    gameStateBadge,
    priceLabel,
    spotsLabel,
} from '../../helpers/game.helper';
import {
    levelLabel,
    skillLabel,
    sportIcon,
    sportLabel,
} from '../../helpers/label.helper';
import { useDocumentTitle } from '../../hooks/use-document-title.hook';
import { useFetch } from '../../hooks/use-fetch.hook';
import type { Game } from '../../types/game.types';
import { formatDateTime, formatTime } from '../../utils/date.util';
import { GameActions } from '../../widgets/game-actions';
import { GameComments } from '../../widgets/game-comments';
import { GameParticipants } from '../../widgets/game-participants';
import styles from './game-detail.module.css';

const endTime = (game: Game): string =>
    formatTime(
        new Date(
            new Date(game.starts_at).getTime() + game.duration_minutes * 60_000,
        ).toISOString(),
    );

export const GameDetailPage: FC = () => {
    const gameId = Number(useParams().gameId);
    const { user } = useAuth();
    const navigate = useNavigate();

    const load = useCallback(
        (): Promise<Game> => gamesApi.get(gameId),
        [gameId],
    );
    const game = useFetch(load);
    const { reload } = game;

    // is_joined / is_organizer depend on who is asking: reload after logging in or out.
    const userId = user?.id ?? null;
    const isFirstRender = useRef(true);
    useEffect((): void => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        reload();
    }, [userId, reload]);
    useDocumentTitle(game.data?.title ?? 'Game');

    const handleDeleted = useCallback(
        (): void => navigate(ROUTES.GAMES, { replace: true }),
        [navigate],
    );

    if (game.loading && !game.data) {
        return <Spinner />;
    }

    if (!game.data) {
        return (
            <section>
                <ErrorAlert error={game.error} onRetry={game.reload} />
                <Link to={ROUTES.GAMES}>← Back to games</Link>
            </section>
        );
    }

    const current = game.data;
    const state = gameStateBadge(current);

    return (
        <section>
            <Link to={ROUTES.GAMES} className={styles.back}>
                ← All games
            </Link>

            <div className={styles.layout}>
                <div className={styles.main}>
                    <article className={`panel ${styles.hero}`}>
                        <div className={styles.badges}>
                            <Badge tone={current.sport}>
                                {sportIcon(current.sport)}{' '}
                                {sportLabel(current.sport)}
                            </Badge>
                            <Badge tone={state.tone}>{state.label}</Badge>
                            <Badge>{levelLabel(current.level)}</Badge>
                        </div>
                        <h1 className={styles.title}>{current.title}</h1>

                        <dl className={styles.facts}>
                            <div>
                                <dt>When</dt>
                                <dd>
                                    {formatDateTime(current.starts_at)} –{' '}
                                    {endTime(current)}
                                    <span className="muted">
                                        {' '}
                                        ·{' '}
                                        {durationLabel(
                                            current.duration_minutes,
                                        )}
                                    </span>
                                </dd>
                            </div>
                            <div>
                                <dt>Where</dt>
                                <dd>
                                    <Link to={ROUTES.VENUE(current.venue.id)}>
                                        {current.venue.name}
                                    </Link>
                                    <span className="muted">
                                        {' '}
                                        · {current.venue.address},{' '}
                                        {current.venue.district}
                                    </span>
                                </dd>
                            </div>
                            <div>
                                <dt>Price</dt>
                                <dd>{priceLabel(current.price)} per player</dd>
                            </div>
                            <div>
                                <dt>Spots</dt>
                                <dd>
                                    <CapacityBar
                                        taken={current.players_count}
                                        capacity={current.capacity}
                                    />
                                    <span className={styles.spots}>
                                        {spotsLabel(current)}
                                    </span>
                                </dd>
                            </div>
                        </dl>

                        {current.description && (
                            <p className={styles.description}>
                                {current.description}
                            </p>
                        )}

                        <div className={styles.organizer}>
                            <Avatar name={current.organizer.full_name} />
                            <div>
                                <span className="muted">Organized by</span>
                                <div className="strong">
                                    {current.organizer.full_name}{' '}
                                    <span className="muted">
                                        ·{' '}
                                        {skillLabel(
                                            current.organizer.skill_level,
                                        )}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className={styles.actions}>
                            <GameActions
                                game={current}
                                onChanged={game.setData}
                                onDeleted={handleDeleted}
                            />
                        </div>
                    </article>

                    {user ? (
                        <GameComments gameId={current.id} />
                    ) : (
                        <div className={`panel ${styles.locked}`}>
                            <h2>Discussion</h2>
                            <p className="muted">
                                Players discuss the details here: who brings the
                                ball, where to meet.{' '}
                                <Link
                                    to={ROUTES.LOGIN}
                                    state={{ from: ROUTES.GAME(current.id) }}
                                >
                                    Log in
                                </Link>{' '}
                                to read and write.
                            </p>
                        </div>
                    )}
                </div>

                <aside className={styles.side}>
                    {user ? (
                        <GameParticipants
                            game={current}
                            onChanged={game.setData}
                        />
                    ) : (
                        <div className={`panel ${styles.locked}`}>
                            <h2>Players</h2>
                            <p className="muted">
                                {current.players_count} of {current.capacity}{' '}
                                spots are taken. Log in to see who is playing.
                            </p>
                        </div>
                    )}
                </aside>
            </div>
        </section>
    );
};
