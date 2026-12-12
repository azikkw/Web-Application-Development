import { memo, type FC, type ReactNode } from 'react';
import styles from './empty-state.module.css';

type EmptyStateProps = Readonly<{
    icon?: string;
    title: string;
    children?: ReactNode;
    action?: ReactNode;
}>;

export const EmptyState: FC<EmptyStateProps> = memo(
    ({
        icon = '🔍',
        title,
        children,
        action,
    }) => (
        <div className={styles.empty}>
            <div className={styles.icon} aria-hidden="true">
                {icon}
            </div>
            <h3 className={styles.title}>{title}</h3>
            {children && <div className={styles.text}>{children}</div>}
            {action && <div className={styles.action}>{action}</div>}
        </div>
    ),
);
