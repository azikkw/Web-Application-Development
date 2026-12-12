import { memo, useCallback, useState, type FC } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { gamesApi } from '../../api/games.api';
import { ConfirmDialog } from '../../components/confirm-dialog';
import { ROUTES } from '../../constants/routes.constants';
import { useAuth, type LoginLocationState } from '../../contexts/auth.context';
import { useToast } from '../../contexts/toast.context';
import { toApiError } from '../../helpers/api-error.helper';
import { isGameEditable, joinBlockReason } from '../../helpers/game.helper';
import type { Game, GameStatus } from '../../types/game.types';
import styles from './game-actions.module.css';

type GameActionsProps = Readonly<{
    game: Game;
    onChanged: (game: Game) => void;
    onDeleted: () => void;
}>;

type PendingConfirm = 'leave' | 'cancel' | 'delete' | null;

const CONFIRM_TEXT: Readonly<
    Record<
        Exclude<PendingConfirm, null>,
        Readonly<{ title: string; text: string; label: string }>
    >
> = {
    leave: {
        title: 'Leave this game?',
        text: 'Your spot will be free for someone else.',
        label: 'Leave game',
    },
    cancel: {
        title: 'Cancel this game?',
        text: 'Players will see that the game is cancelled. This cannot be undone.',
        label: 'Cancel game',
    },
    delete: {
        title: 'Delete this game?',
        text: 'The game, its players list and discussion will be deleted for good.',
        label: 'Delete game',
    },
};

/** Join / leave for players, management buttons for the organizer, a login prompt for guests. */
export const GameActions: FC<GameActionsProps> = memo(
    ({ game, onChanged, onDeleted }: GameActionsProps) => {
        const { user } = useAuth();
        const toast = useToast();
        const location = useLocation();
        const [busy, setBusy] = useState(false);
        const [pending, setPending] = useState<PendingConfirm>(null);

        const run = useCallback(
            async (action: () => Promise<void>): Promise<void> => {
                setBusy(true);
                try {
                    await action();
                } catch (error) {
                    toast.error(toApiError(error).message);
                } finally {
                    setBusy(false);
                    setPending(null);
                }
            },
            [toast],
        );

        const handleJoin = useCallback(
            (): Promise<void> =>
                run(async (): Promise<void> => {
                    onChanged(await gamesApi.join(game.id));
                    toast.success("You're in! See you on the pitch.");
                }),
            [run, onChanged, game.id, toast],
        );

        const setStatus = useCallback(
            (status: GameStatus, message: string): Promise<void> =>
                run(async (): Promise<void> => {
                    onChanged(await gamesApi.update(game.id, { status }));
                    toast.success(message);
                }),
            [run, onChanged, game.id, toast],
        );

        const handleConfirm = useCallback((): void => {
            if (pending === 'leave' && user) {
                void run(async (): Promise<void> => {
                    onChanged(
                        await gamesApi.removeParticipant(game.id, user.id),
                    );
                    toast.success('You left the game');
                });
            } else if (pending === 'cancel') {
                void setStatus('cancelled', 'The game is cancelled');
            } else if (pending === 'delete') {
                void run(async (): Promise<void> => {
                    await gamesApi.remove(game.id);
                    toast.success('The game is deleted');
                    onDeleted();
                });
            }
        }, [
            pending,
            user,
            run,
            onChanged,
            game.id,
            toast,
            setStatus,
            onDeleted,
        ]);

        const closeConfirm = useCallback((): void => setPending(null), []);

        if (!user) {
            const state: LoginLocationState = { from: location.pathname };
            return (
                <div className={styles.guest}>
                    <p>
                        Log in to join this game, see who plays and join the
                        discussion.
                    </p>
                    <div className={styles.buttons}>
                        <Link
                            to={ROUTES.LOGIN}
                            state={state}
                            className="btn btn-accent"
                        >
                            Log in to join
                        </Link>
                        <Link
                            to={ROUTES.REGISTER}
                            state={state}
                            className="btn"
                        >
                            Create account
                        </Link>
                    </div>
                </div>
            );
        }

        const blockReason = joinBlockReason(game);
        const editable = isGameEditable(game);
        const confirm = pending ? CONFIRM_TEXT[pending] : null;

        return (
            <div className={styles.actions}>
                {game.is_organizer ? (
                    <div className={styles.buttons}>
                        {editable && (
                            <Link
                                to={ROUTES.GAME_EDIT(game.id)}
                                className="btn btn-primary"
                            >
                                Edit game
                            </Link>
                        )}
                        {editable && game.status === 'open' && (
                            <button
                                type="button"
                                className="btn"
                                disabled={busy}
                                onClick={(): Promise<void> =>
                                    setStatus(
                                        'closed',
                                        'Registration is closed',
                                    )
                                }
                            >
                                Close registration
                            </button>
                        )}
                        {editable && game.status === 'closed' && (
                            <button
                                type="button"
                                className="btn"
                                disabled={busy}
                                onClick={(): Promise<void> =>
                                    setStatus(
                                        'open',
                                        'Registration is open again',
                                    )
                                }
                            >
                                Reopen registration
                            </button>
                        )}
                        {editable && (
                            <button
                                type="button"
                                className="btn btn-danger"
                                disabled={busy}
                                onClick={(): void => setPending('cancel')}
                            >
                                Cancel game
                            </button>
                        )}
                        <button
                            type="button"
                            className="btn btn-danger"
                            disabled={busy}
                            onClick={(): void => setPending('delete')}
                        >
                            Delete
                        </button>
                    </div>
                ) : game.is_joined ? (
                    <div className={styles.buttons}>
                        <span className={styles.joined}>
                            ✓ You're in this game
                        </span>
                        {!game.is_past && game.status !== 'cancelled' && (
                            <button
                                type="button"
                                className="btn btn-danger"
                                disabled={busy}
                                onClick={(): void => setPending('leave')}
                            >
                                Leave game
                            </button>
                        )}
                    </div>
                ) : (
                    <div className={styles.buttons}>
                        <button
                            type="button"
                            className="btn btn-accent"
                            disabled={busy || blockReason !== null}
                            onClick={handleJoin}
                        >
                            {busy ? 'Joining…' : 'Join game'}
                        </button>
                        {blockReason && (
                            <span className="muted">{blockReason}</span>
                        )}
                    </div>
                )}

                {confirm && (
                    <ConfirmDialog
                        title={confirm.title}
                        confirmLabel={confirm.label}
                        busy={busy}
                        onConfirm={handleConfirm}
                        onCancel={closeConfirm}
                    >
                        {confirm.text}
                    </ConfirmDialog>
                )}
            </div>
        );
    },
);
