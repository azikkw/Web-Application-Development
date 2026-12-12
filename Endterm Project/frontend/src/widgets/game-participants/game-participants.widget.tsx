import {
    memo,
    useCallback,
    useEffect,
    useRef,
    useState,
    type FC,
} from 'react';
import { gamesApi } from '../../api/games.api';
import { Avatar } from '../../components/avatar';
import { Badge } from '../../components/badge';
import { ConfirmDialog } from '../../components/confirm-dialog';
import { ErrorAlert } from '../../components/error-alert';
import { Spinner } from '../../components/spinner';
import { useToast } from '../../contexts/toast.context';
import { toApiError } from '../../helpers/api-error.helper';
import { isGameEditable } from '../../helpers/game.helper';
import { skillLabel } from '../../helpers/label.helper';
import { useFetch } from '../../hooks/use-fetch.hook';
import type { Game, Participant } from '../../types/game.types';
import type { UserShort } from '../../types/user.types';
import styles from './game-participants.module.css';

type GameParticipantsProps = Readonly<{
    game: Game;
    onChanged: (game: Game) => void;
}>;

/** Who plays. Logged-in users only; the organizer can remove players. */
export const GameParticipants: FC<GameParticipantsProps> = memo(
    ({ game, onChanged }: GameParticipantsProps) => {
        const toast = useToast();
        const [removing, setRemoving] = useState<UserShort | null>(null);
        const [busy, setBusy] = useState(false);

        const gameId = game.id;
        const load = useCallback(
            (): Promise<ReadonlyArray<Participant>> =>
                gamesApi.participants(gameId),
            [gameId],
        );
        const participants = useFetch(load);
        const { reload } = participants;

        // Reload when the number of players changes (someone joined, left or was removed).
        const playersCount = game.players_count;
        const isFirstRender = useRef(true);
        useEffect((): void => {
            if (isFirstRender.current) {
                isFirstRender.current = false;
                return;
            }
            reload();
        }, [playersCount, reload]);

        const canManage = game.is_organizer && isGameEditable(game);

        const handleRemove = useCallback(async (): Promise<void> => {
            if (!removing) {
                return;
            }
            setBusy(true);
            try {
                onChanged(
                    await gamesApi.removeParticipant(gameId, removing.id),
                );
                toast.success(
                    `${removing.full_name} was removed from the game`,
                );
            } catch (error) {
                toast.error(toApiError(error).message);
            } finally {
                setBusy(false);
                setRemoving(null);
            }
        }, [removing, gameId, onChanged, toast]);

        const closeConfirm = useCallback((): void => setRemoving(null), []);

        return (
            <section className="panel">
                <h2 className={styles.heading}>
                    Players{' '}
                    <span className="muted">({game.players_count})</span>
                </h2>

                <ErrorAlert
                    error={participants.error}
                    onRetry={participants.reload}
                />

                {participants.loading && !participants.data ? (
                    <Spinner />
                ) : (
                    <ul className={styles.list}>
                        {participants.data?.map(
                            (participant) => (
                                <li
                                    key={participant.user.id}
                                    className={styles.item}
                                >
                                    <Avatar name={participant.user.full_name} />
                                    <div className={styles.person}>
                                        <span className="strong">
                                            {participant.user.full_name}
                                        </span>
                                        <span className={styles.skill}>
                                            {skillLabel(
                                                participant.user.skill_level,
                                            )}
                                        </span>
                                    </div>
                                    {participant.is_organizer ? (
                                        <Badge tone="info">Organizer</Badge>
                                    ) : (
                                        canManage && (
                                            <button
                                                type="button"
                                                className="btn btn-small btn-danger"
                                                onClick={(): void =>
                                                    setRemoving(
                                                        participant.user,
                                                    )
                                                }
                                            >
                                                Remove
                                            </button>
                                        )
                                    )}
                                </li>
                            ),
                        )}
                    </ul>
                )}

                {removing && (
                    <ConfirmDialog
                        title="Remove player?"
                        confirmLabel="Remove"
                        busy={busy}
                        onConfirm={handleRemove}
                        onCancel={closeConfirm}
                    >
                        {removing.full_name} will be removed from this game and
                        their spot freed.
                    </ConfirmDialog>
                )}
            </section>
        );
    },
);
