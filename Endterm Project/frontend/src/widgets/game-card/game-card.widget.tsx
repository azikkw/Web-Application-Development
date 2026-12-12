import { memo, type FC } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/badge';
import { CapacityBar } from '../../components/capacity-bar';
import { ROUTES } from '../../constants/routes.constants';
import { gameStateBadge, priceLabel } from '../../helpers/game.helper';
import { levelLabel, sportIcon, sportLabel } from '../../helpers/label.helper';
import type { Game } from '../../types/game.types';
import { formatDateTime } from '../../utils/date.util';
import styles from './game-card.module.css';

type GameCardProps = Readonly<{ game: Game }>;

/** A game in lists: what, when, where, how many spots left. */
export const GameCard: FC<GameCardProps> = memo(
    ({ game }: GameCardProps) => {
        const state = gameStateBadge(game);

        return (
            <article className={styles.card}>
                <div className={styles.top}>
                    <Badge tone={game.sport}>
                        {sportIcon(game.sport)} {sportLabel(game.sport)}
                    </Badge>
                    <Badge tone={state.tone}>{state.label}</Badge>
                </div>

                <h3 className={styles.title}>
                    <Link to={ROUTES.GAME(game.id)} className={styles.link}>
                        {game.title}
                    </Link>
                </h3>

                <ul className={styles.meta}>
                    <li>
                        <span aria-hidden="true">🗓</span>{' '}
                        {formatDateTime(game.starts_at)}
                    </li>
                    <li>
                        <span aria-hidden="true">📍</span> {game.venue.name} ·{' '}
                        {game.venue.district}
                    </li>
                    <li>
                        <span aria-hidden="true">🎯</span>{' '}
                        {levelLabel(game.level)} · {priceLabel(game.price)}
                    </li>
                </ul>

                <CapacityBar
                    taken={game.players_count}
                    capacity={game.capacity}
                />

                <div className={styles.footer}>
                    <span className={styles.organizer}>
                        by {game.organizer.full_name}
                    </span>
                    {game.is_organizer ? (
                        <Badge tone="info">You organize</Badge>
                    ) : game.is_joined ? (
                        <Badge tone="info">You're in</Badge>
                    ) : null}
                </div>
            </article>
        );
    },
);
