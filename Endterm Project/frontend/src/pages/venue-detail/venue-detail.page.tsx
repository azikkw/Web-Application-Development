import { useCallback, useState, type FC } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { venuesApi } from '../../api/venues.api';
import { Badge } from '../../components/badge';
import { ConfirmDialog } from '../../components/confirm-dialog';
import { EmptyState } from '../../components/empty-state';
import { ErrorAlert } from '../../components/error-alert';
import { Modal } from '../../components/modal';
import { PageHeader } from '../../components/page-header';
import { Spinner } from '../../components/spinner';
import { ROUTES } from '../../constants/routes.constants';
import { useAuth } from '../../contexts/auth.context';
import { useToast } from '../../contexts/toast.context';
import { toApiError } from '../../helpers/api-error.helper';
import { surfaceLabel } from '../../helpers/label.helper';
import { useDocumentTitle } from '../../hooks/use-document-title.hook';
import { useFetch } from '../../hooks/use-fetch.hook';
import type { Game } from '../../types/game.types';
import type { Venue, VenueInput } from '../../types/venue.types';
import { formatDate } from '../../utils/date.util';
import { GameCard } from '../../widgets/game-card';
import { VenueForm } from '../../widgets/venue-form';
import styles from './venue-detail.module.css';

export const VenueDetailPage: FC = () => {
    const venueId = Number(useParams().venueId);
    const { user } = useAuth();
    const toast = useToast();
    const navigate = useNavigate();
    const [editing, setEditing] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const loadVenue = useCallback(
        (): Promise<Venue> => venuesApi.get(venueId),
        [venueId],
    );
    const venue = useFetch(loadVenue);
    const loadGames = useCallback(
        (): Promise<ReadonlyArray<Game>> => venuesApi.games(venueId),
        [venueId],
    );
    const games = useFetch(loadGames);
    useDocumentTitle(venue.data?.name ?? 'Venue');

    const openEdit = useCallback((): void => setEditing(true), []);
    const closeEdit = useCallback((): void => setEditing(false), []);
    const openDelete = useCallback((): void => setConfirmDelete(true), []);
    const closeDelete = useCallback((): void => setConfirmDelete(false), []);

    const { setData } = venue;
    const handleUpdate = useCallback(
        async (data: VenueInput): Promise<void> => {
            setData(await venuesApi.update(venueId, data));
            toast.success('Venue updated');
            setEditing(false);
        },
        [venueId, setData, toast],
    );

    const handleDelete = useCallback(async (): Promise<void> => {
        setDeleting(true);
        try {
            await venuesApi.remove(venueId);
            toast.success('Venue deleted');
            navigate(ROUTES.VENUES, { replace: true });
        } catch (error) {
            toast.error(toApiError(error).message);
            setDeleting(false);
            setConfirmDelete(false);
        }
    }, [venueId, toast, navigate]);

    if (venue.loading && !venue.data) {
        return <Spinner />;
    }
    if (!venue.data) {
        return (
            <section>
                <ErrorAlert error={venue.error} onRetry={venue.reload} />
                <Link to={ROUTES.VENUES}>← Back to venues</Link>
            </section>
        );
    }

    const current = venue.data;
    const hasGames = (games.data?.length ?? 0) > 0;

    return (
        <section>
            <Link to={ROUTES.VENUES} className={styles.back}>
                ← All venues
            </Link>

            <div className={`panel ${styles.hero}`}>
                <div className={styles.badges}>
                    <Badge>{surfaceLabel(current.surface)}</Badge>
                    {current.is_owner && (
                        <Badge tone="info">Added by you</Badge>
                    )}
                </div>
                <h1 className={styles.title}>{current.name}</h1>
                <p className={styles.address}>
                    📍 {current.address} · {current.district}
                </p>
                {current.description && (
                    <p className={styles.description}>{current.description}</p>
                )}
                <p className="muted">
                    Added{' '}
                    {current.created_by
                        ? `by ${current.created_by.full_name} `
                        : ''}
                    on {formatDate(current.created_at)}
                </p>

                <div className={styles.actions}>
                    {user && (
                        <Link
                            to={`${ROUTES.GAME_NEW}?venue=${current.id}`}
                            className="btn btn-accent"
                        >
                            Organize a game here
                        </Link>
                    )}
                    {current.is_owner && (
                        <>
                            <button
                                type="button"
                                className="btn"
                                onClick={openEdit}
                            >
                                Edit venue
                            </button>
                            <button
                                type="button"
                                className="btn btn-danger"
                                onClick={openDelete}
                                disabled={hasGames}
                                title={
                                    hasGames
                                        ? 'A venue with games cannot be deleted'
                                        : undefined
                                }
                            >
                                Delete
                            </button>
                        </>
                    )}
                </div>
            </div>

            <PageHeader level={2} title="Upcoming games here" />
            <ErrorAlert error={games.error} onRetry={games.reload} />
            {games.loading && !games.data ? (
                <Spinner />
            ) : !hasGames ? (
                <EmptyState
                    icon="📅"
                    title="No upcoming games at this venue"
                    action={
                        user ? (
                            <Link
                                to={`${ROUTES.GAME_NEW}?venue=${current.id}`}
                                className="btn btn-primary"
                            >
                                Organize one
                            </Link>
                        ) : undefined
                    }
                />
            ) : (
                <div className="card-grid">
                    {games.data?.map(
                        (game) => (
                            <GameCard key={game.id} game={game} />
                        ),
                    )}
                </div>
            )}

            {editing && (
                <Modal title="Edit venue" onClose={closeEdit}>
                    <VenueForm
                        initial={current}
                        onSubmit={handleUpdate}
                        onCancel={closeEdit}
                    />
                </Modal>
            )}

            {confirmDelete && (
                <ConfirmDialog
                    title="Delete this venue?"
                    confirmLabel="Delete venue"
                    busy={deleting}
                    onConfirm={handleDelete}
                    onCancel={closeDelete}
                >
                    {current.name} will be removed. Venues that have games
                    cannot be deleted.
                </ConfirmDialog>
            )}
        </section>
    );
};
