import { memo, type FC, type ReactNode } from 'react';
import styles from './filter-bar.module.css';

type FilterBarProps = Readonly<{ children: ReactNode }>;

/** Panel above a list that holds search inputs, filters and sorting. */
export const FilterBar: FC<FilterBarProps> = memo(
    ({ children }) => (
        <div className={styles.bar}>{children}</div>
    ),
);
