import { memo, type FC } from 'react';
import styles from './spinner.module.css';

type SpinnerProps = Readonly<{ label?: string }>;

export const Spinner: FC<SpinnerProps> = memo(
    ({ label = 'Loading…' }) => (
        <div className={styles.wrap} role="status">
            <span className={styles.spinner} aria-hidden="true" />
            <span>{label}</span>
        </div>
    ),
);
