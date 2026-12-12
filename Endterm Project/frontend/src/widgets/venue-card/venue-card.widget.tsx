import { memo, type FC } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/badge';
import { ROUTES } from '../../constants/routes.constants';
import { surfaceLabel } from '../../helpers/label.helper';
import type { Venue } from '../../types/venue.types';
import styles from './venue-card.module.css';

type VenueCardProps = Readonly<{ venue: Venue }>;

export const VenueCard: FC<VenueCardProps> = memo(
    ({ venue }: VenueCardProps) => {
        const games = venue.upcoming_games_count;

        return (
            <article className={styles.card}>
                <div className={styles.top}>
                    <Badge>{surfaceLabel(venue.surface)}</Badge>
                    {venue.is_owner && <Badge tone="info">Added by you</Badge>}
                </div>
                <h3 className={styles.title}>
                    <Link to={ROUTES.VENUE(venue.id)} className={styles.link}>
                        {venue.name}
                    </Link>
                </h3>
                <p className={styles.address}>
                    <span aria-hidden="true">📍</span> {venue.address} ·{' '}
                    {venue.district}
                </p>
                <p className={games > 0 ? styles.games : styles.noGames}>
                    {games === 0
                        ? 'No upcoming games yet'
                        : `${games} upcoming ${games === 1 ? 'game' : 'games'}`}
                </p>
            </article>
        );
    },
);
