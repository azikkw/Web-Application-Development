import {
    memo,
    useCallback,
    useEffect,
    useState,
    type ChangeEvent,
    type FC,
    type FormEvent,
} from 'react';
import { commentsApi } from '../../api/comments.api';
import { ConfirmDialog } from '../../components/confirm-dialog';
import { ErrorAlert } from '../../components/error-alert';
import { Spinner } from '../../components/spinner';
import { COMMENTS_PAGE_SIZE } from '../../constants/pagination.constants';
import { useToast } from '../../contexts/toast.context';
import { toApiError, type ApiError } from '../../helpers/api-error.helper';
import type { Comment } from '../../types/comment.types';
import { isBlank } from '../../utils/validation.util';
import { CommentItem } from './components/comment-item';
import styles from './game-comments.module.css';
import { COMMENT_MAX_LENGTH } from './game-comments.constants';

type GameCommentsProps = Readonly<{ gameId: number }>;

type CommentsState = Readonly<{
    items: ReadonlyArray<Comment>;
    total: number;
    page: number;
}>;

const EMPTY_STATE: CommentsState = { items: [], total: 0, page: 0 };

/** The game's discussion, newest first, with "Show older" paging. Logged-in users only. */
export const GameComments: FC<GameCommentsProps> = memo(
    ({ gameId }: GameCommentsProps) => {
        const toast = useToast();
        const [state, setState] = useState<CommentsState>(EMPTY_STATE);
        const [loading, setLoading] = useState(true);
        const [error, setError] = useState<ApiError | null>(null);
        const [text, setText] = useState('');
        const [posting, setPosting] = useState(false);
        const [deleting, setDeleting] = useState<Comment | null>(null);
        const [deleteBusy, setDeleteBusy] = useState(false);

        const loadPage = useCallback(
            async (page: number): Promise<void> => {
                setLoading(true);
                setError(null);
                try {
                    const result = await commentsApi.list(gameId, {
                        page,
                        size: COMMENTS_PAGE_SIZE,
                        order: 'desc',
                    });
                    setState(
                        (current): CommentsState => ({
                            items:
                                page === 1
                                    ? result.items
                                    : [...current.items, ...result.items],
                            total: result.total,
                            page,
                        }),
                    );
                } catch (err) {
                    setError(toApiError(err));
                } finally {
                    setLoading(false);
                }
            },
            [gameId],
        );

        useEffect((): void => {
            void loadPage(1);
        }, [loadPage]);

        const reloadFirstPage = useCallback((): void => {
            void loadPage(1);
        }, [loadPage]);

        const loadOlder = useCallback((): void => {
            void loadPage(state.page + 1);
        }, [loadPage, state.page]);

        const handleTextChange = useCallback(
            (event: ChangeEvent<HTMLTextAreaElement>): void =>
                setText(event.target.value),
            [],
        );

        const handlePost = useCallback(
            async (event: FormEvent): Promise<void> => {
                event.preventDefault();
                if (isBlank(text)) {
                    return;
                }
                setPosting(true);
                try {
                    const created = await commentsApi.create(
                        gameId,
                        text.trim(),
                    );
                    setState(
                        (current): CommentsState => ({
                            ...current,
                            items: [created, ...current.items],
                            total: current.total + 1,
                        }),
                    );
                    setText('');
                } catch (err) {
                    toast.error(toApiError(err).message);
                } finally {
                    setPosting(false);
                }
            },
            [text, gameId, toast],
        );

        const handleUpdated = useCallback((updated: Comment): void => {
            setState(
                (current): CommentsState => ({
                    ...current,
                    items: current.items.map(
                        (c): Comment => (c.id === updated.id ? updated : c),
                    ),
                }),
            );
        }, []);

        const handleDelete = useCallback(async (): Promise<void> => {
            if (!deleting) {
                return;
            }
            setDeleteBusy(true);
            try {
                await commentsApi.remove(deleting.id);
                setState(
                    (current): CommentsState => ({
                        ...current,
                        items: current.items.filter(
                            (c): boolean => c.id !== deleting.id,
                        ),
                        total: current.total - 1,
                    }),
                );
                toast.success('Comment deleted');
            } catch (err) {
                toast.error(toApiError(err).message);
            } finally {
                setDeleteBusy(false);
                setDeleting(null);
            }
        }, [deleting, toast]);

        const closeConfirm = useCallback((): void => setDeleting(null), []);

        const hasMore = state.items.length < state.total;

        return (
            <section className="panel">
                <h2 className={styles.heading}>
                    Discussion <span className="muted">({state.total})</span>
                </h2>

                <form className={styles.form} onSubmit={handlePost}>
                    <textarea
                        value={text}
                        rows={2}
                        maxLength={COMMENT_MAX_LENGTH}
                        placeholder="Ask a question or tell others you're bringing a ball…"
                        onChange={handleTextChange}
                        aria-label="New comment"
                    />
                    <div className={styles.formActions}>
                        <button
                            type="submit"
                            className="btn btn-primary btn-small"
                            disabled={posting || isBlank(text)}
                        >
                            {posting ? 'Posting…' : 'Post'}
                        </button>
                    </div>
                </form>

                <ErrorAlert error={error} onRetry={reloadFirstPage} />

                {state.items.length === 0 && !loading && !error && (
                    <p className="muted">
                        No comments yet. Start the conversation!
                    </p>
                )}

                <ul className={styles.list}>
                    {state.items.map(
                        (comment) => (
                            <CommentItem
                                key={comment.id}
                                comment={comment}
                                onUpdated={handleUpdated}
                                onDeleteRequest={setDeleting}
                            />
                        ),
                    )}
                </ul>

                {loading && <Spinner label="Loading comments…" />}

                {hasMore && !loading && (
                    <button
                        type="button"
                        className="btn btn-small btn-block"
                        onClick={loadOlder}
                    >
                        Show older comments
                    </button>
                )}

                {deleting && (
                    <ConfirmDialog
                        title="Delete comment?"
                        confirmLabel="Delete"
                        busy={deleteBusy}
                        onConfirm={handleDelete}
                        onCancel={closeConfirm}
                    >
                        This comment will be removed from the discussion.
                    </ConfirmDialog>
                )}
            </section>
        );
    },
);
