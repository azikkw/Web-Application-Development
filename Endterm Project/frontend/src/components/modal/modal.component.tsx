import {
    memo,
    useCallback,
    useEffect,
    type FC,
    type MouseEvent,
    type ReactNode,
} from 'react';
import styles from './modal.module.css';

type ModalProps = Readonly<{
    title: string;
    onClose: () => void;
    children: ReactNode;
}>;

export const Modal: FC<ModalProps> = memo(
    ({ title, onClose, children }) => {
        useEffect((): (() => void) => {
            const onKey = (event: KeyboardEvent): void => {
                if (event.key === 'Escape') {
                    onClose();
                }
            };
            window.addEventListener('keydown', onKey);
            return (): void => window.removeEventListener('keydown', onKey);
        }, [onClose]);

        const handleBackdrop = useCallback(
            (event: MouseEvent<HTMLDivElement>): void => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            },
            [onClose],
        );

        return (
            <div className={styles.backdrop} onMouseDown={handleBackdrop}>
                <div
                    className={styles.modal}
                    role="dialog"
                    aria-modal="true"
                    aria-label={title}
                >
                    <header className={styles.header}>
                        <h2>{title}</h2>
                        <button
                            type="button"
                            className={styles.close}
                            aria-label="Close"
                            onClick={onClose}
                        >
                            ×
                        </button>
                    </header>
                    {children}
                </div>
            </div>
        );
    },
);
