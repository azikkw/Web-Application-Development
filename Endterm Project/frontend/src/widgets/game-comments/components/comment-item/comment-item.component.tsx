import {
    memo,
    useCallback,
    useState,
    type ChangeEvent,
    type FC,
    type FormEvent,
} from 'react';
import { commentsApi } from '../../../../api/comments.api';
import { Avatar } from '../../../../components/avatar';
import { useToast } from '../../../../contexts/toast.context';
import { toApiError } from '../../../../helpers/api-error.helper';
import type { Comment } from '../../../../types/comment.types';
import { formatRelative } from '../../../../utils/date.util';
import { isBlank } from '../../../../utils/validation.util';
import { COMMENT_MAX_LENGTH } from '../../game-comments.constants';
import styles from './comment-item.module.css';

type CommentItemProps = Readonly<{
    comment: Comment;
    onUpdated: (comment: Comment) => void;
    onDeleteRequest: (comment: Comment) => void;
}>;

/** One comment with inline editing for its author. */
export const CommentItem: FC<CommentItemProps> = memo(
    ({
        comment,
        onUpdated,
        onDeleteRequest,
    }: CommentItemProps) => {
        const toast = useToast();
        const [editing, setEditing] = useState(false);
        const [text, setText] = useState(comment.text);
        const [saving, setSaving] = useState(false);

        const startEditing = useCallback((): void => {
            setText(comment.text);
            setEditing(true);
        }, [comment.text]);

        const stopEditing = useCallback((): void => setEditing(false), []);

        const handleChange = useCallback(
            (event: ChangeEvent<HTMLTextAreaElement>): void =>
                setText(event.target.value),
            [],
        );

        const handleSave = useCallback(
            async (event: FormEvent): Promise<void> => {
                event.preventDefault();
                if (isBlank(text)) {
                    toast.error('A comment cannot be empty');
                    return;
                }
                setSaving(true);
                try {
                    onUpdated(
                        await commentsApi.update(comment.id, text.trim()),
                    );
                    setEditing(false);
                } catch (error) {
                    toast.error(toApiError(error).message);
                } finally {
                    setSaving(false);
                }
            },
            [text, comment.id, onUpdated, toast],
        );

        return (
            <li className={styles.item}>
                <Avatar name={comment.author.full_name} size="small" />
                <div className={styles.body}>
                    <div className={styles.header}>
                        <span className="strong">
                            {comment.author.full_name}
                        </span>
                        <span className={styles.time}>
                            {formatRelative(comment.created_at)}
                            {comment.updated_at && ' · edited'}
                        </span>
                    </div>

                    {editing ? (
                        <form className={styles.editForm} onSubmit={handleSave}>
                            <textarea
                                value={text}
                                rows={2}
                                maxLength={COMMENT_MAX_LENGTH}
                                onChange={handleChange}
                                autoFocus
                            />
                            <div className={styles.actions}>
                                <button
                                    type="button"
                                    className="btn btn-small btn-ghost"
                                    onClick={stopEditing}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-small btn-primary"
                                    disabled={saving}
                                >
                                    {saving ? 'Saving…' : 'Save'}
                                </button>
                            </div>
                        </form>
                    ) : (
                        <p className={styles.text}>{comment.text}</p>
                    )}

                    {!editing && (comment.is_author || comment.can_delete) && (
                        <div className={styles.actions}>
                            {comment.is_author && (
                                <button
                                    type="button"
                                    className={styles.link}
                                    onClick={startEditing}
                                >
                                    Edit
                                </button>
                            )}
                            {comment.can_delete && (
                                <button
                                    type="button"
                                    className={styles.link}
                                    onClick={(): void =>
                                        onDeleteRequest(comment)
                                    }
                                >
                                    Delete
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </li>
        );
    },
);
