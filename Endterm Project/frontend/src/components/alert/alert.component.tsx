import { memo, type FC, type ReactNode } from 'react';
import { cn } from '../../utils/class-names.util';
import styles from './alert.module.css';

type AlertProps = Readonly<{
    kind: 'error' | 'info' | 'success';
    children: ReactNode;
    action?: ReactNode;
}>;

export const Alert: FC<AlertProps> = memo(
    ({ kind, children, action }) => (
        <div
            className={cn(styles.alert, styles[kind])}
            role={kind === 'error' ? 'alert' : 'status'}
        >
            <div className={styles.body}>{children}</div>
            {action}
        </div>
    ),
);
