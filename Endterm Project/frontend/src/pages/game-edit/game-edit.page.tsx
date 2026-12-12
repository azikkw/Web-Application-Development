import { useCallback, type FC } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { gamesApi } from '../../api/games.api';
import { EmptyState } from '../../components/empty-state';
import { ErrorAlert } from '../../components/error-alert';
import { PageHeader } from '../../components/page-header';
import { Spinner } from '../../components/spinner';
import { ROUTES } from '../../constants/routes.constants';
import { useToast } from '../../contexts/toast.context';
import { isGameEditable } from '../../helpers/game.helper';
import { useDocumentTitle } from '../../hooks/use-document-title.hook';
import { useFetch } from '../../hooks/use-fetch.hook';
import type { Game, GameInput } from '../../types/game.types';
import { GameForm } from '../../widgets/game-form';
import styles from './game-edit.module.css';

/** Only the organizer can edit, and only before the game starts or is cancelled. */
export const GameEditPage: FC = () => {
    const gameId = Number(useParams().gameId);
    const navigate = useNavigate();
    const toast = useToast();
    useDocumentTitle('Edit game');

    const load = useCallback(
        (): Promise<Game> => gamesApi.get(gameId),
        [gameId],
    );
    const game = useFetch(load);

    const handleSubmit = useCallback(
        async (data: GameInput): Promise<void> => {
            await gamesApi.update(gameId, data);
            toast.success('Changes saved');
            navigate(ROUTES.GAME(gameId), { replace: true });
        },
        [gameId, navigate, toast],
    );

    const handleCancel = useCallback(
        (): void => navigate(ROUTES.GAME(gameId)),
        [navigate, gameId],
    );

    if (game.loading && !game.data) {
        return <Spinner />;
    }
    if (!game.data) {
        return <ErrorAlert error={game.error} onRetry={game.reload} />;
    }

    if (!game.data.is_organizer || !isGameEditable(game.data)) {
        return (
            <EmptyState
                icon="🔒"
                title={
                    game.data.is_organizer
                        ? 'This game can no longer be edited'
                        : 'You cannot edit this game'
                }
                action={
                    <Link to={ROUTES.GAME(gameId)} className="btn">
                        Back to the game
                    </Link>
                }
            >
                {game.data.is_organizer
                    ? 'Games that have started or were cancelled stay as they are.'
                    : 'Only the organizer of a game can change it.'}
            </EmptyState>
        );
    }

    return (
        <section className={styles.page}>
            <PageHeader title="Edit game" description={game.data.title} />
            <div className="panel">
                <GameForm
                    initial={game.data}
                    submitLabel="Save changes"
                    onSubmit={handleSubmit}
                    onCancel={handleCancel}
                />
            </div>
        </section>
    );
};
