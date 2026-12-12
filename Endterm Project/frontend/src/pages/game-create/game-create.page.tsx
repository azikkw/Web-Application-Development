import { useCallback, type FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { gamesApi } from '../../api/games.api';
import { PageHeader } from '../../components/page-header';
import { ROUTES } from '../../constants/routes.constants';
import { useToast } from '../../contexts/toast.context';
import { useDocumentTitle } from '../../hooks/use-document-title.hook';
import { useQueryParams } from '../../hooks/use-query-params.hook';
import type { GameInput } from '../../types/game.types';
import { GameForm } from '../../widgets/game-form';
import styles from './game-create.module.css';

/** `?venue=ID` preselects the venue (the "Organize a game here" button on a venue page). */
export const GameCreatePage: FC = () => {
    const navigate = useNavigate();
    const toast = useToast();
    const { getNumber } = useQueryParams();
    useDocumentTitle('Organize a game');

    const handleSubmit = useCallback(
        async (data: GameInput): Promise<void> => {
            const game = await gamesApi.create(data);
            toast.success('Your game is published. Players can join now!');
            navigate(ROUTES.GAME(game.id), { replace: true });
        },
        [navigate, toast],
    );

    const handleCancel = useCallback((): void => navigate(-1), [navigate]);

    return (
        <section className={styles.page}>
            <PageHeader
                title="Organize a game"
                description="You become the organizer and take the first spot. You can edit or cancel the game later."
            />
            <div className="panel">
                <GameForm
                    defaultVenueId={getNumber('venue')}
                    submitLabel="Publish game"
                    onSubmit={handleSubmit}
                    onCancel={handleCancel}
                />
            </div>
        </section>
    );
};
