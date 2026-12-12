import { memo, type FC, type ReactNode } from 'react';
import { Modal } from '../modal';
import styles from './confirm-dialog.module.css';

type ConfirmDialogProps = Readonly<{
    title: string;
    children: ReactNode;
    confirmLabel: string;
    busy?: boolean;
    danger?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}>;

/** "Are you sure?" dialog for destructive actions. */
export const ConfirmDialog: FC<ConfirmDialogProps> = memo(
    ({
        title,
        children,
        confirmLabel,
        busy = false,
        danger = true,
        onConfirm,
        onCancel,
    }) => (
        <Modal title={title} onClose={onCancel}>
            <div className={styles.body}>{children}</div>
            <div className="form-actions">
                <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={onCancel}
                    disabled={busy}
                >
                    Cancel
                </button>
                <button
                    type="button"
                    className={
                        danger ? 'btn btn-danger-solid' : 'btn btn-primary'
                    }
                    onClick={onConfirm}
                    disabled={busy}
                >
                    {busy ? 'Please wait…' : confirmLabel}
                </button>
            </div>
        </Modal>
    ),
);
