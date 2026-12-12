import { memo, type FC, type ReactNode } from 'react';
import { cn } from '../../utils/class-names.util';
import styles from './badge.module.css';

export type BadgeTone =
    | 'success'
    | 'warning'
    | 'danger'
    | 'neutral'
    | 'info'
    | 'football'
    | 'basketball'
    | 'volleyball';

type BadgeProps = Readonly<{
    tone?: BadgeTone;
    children: ReactNode;
}>;

export const Badge: FC<BadgeProps> = memo(
    ({ tone = 'neutral', children }) => (
        <span className={cn(styles.badge, styles[tone])}>{children}</span>
    ),
);
