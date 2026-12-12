import { memo, type FC } from 'react';
import { cn } from '../../utils/class-names.util';
import styles from './toast-list.module.css';

export type ToastItem = Readonly<{
    id: number;
    kind: 'success' | 'error';
    message: string;
}>;

type ToastListProps = Readonly<{
    toasts: ReadonlyArray<ToastItem>;
    onDismiss: (id: number) => void;
}>;

export const ToastList: FC<ToastListProps> = memo(
    ({ toasts, onDismiss }: ToastListProps) => (
        <div className={styles.list} aria-live="polite">
            {toasts.map(
                (toast) => (
                    <div
                        key={toast.id}
                        className={cn(styles.toast, styles[toast.kind])}
                        role={toast.kind === 'error' ? 'alert' : 'status'}
                    >
                        <span className={styles.message}>{toast.message}</span>
                        <button
                            type="button"
                            className={styles.close}
                            aria-label="Dismiss"
                            onClick={(): void => onDismiss(toast.id)}
                        >
                            ×
                        </button>
                    </div>
                ),
            )}
        </div>
    ),
);
