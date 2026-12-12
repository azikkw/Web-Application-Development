import { memo, type FC, type ReactNode } from 'react';
import { cn } from '../../utils/class-names.util';
import styles from './filter-field.module.css';

type FilterFieldProps = Readonly<{
    label: string;
    children: ReactNode;
    width?: 'narrow' | 'normal' | 'wide';
}>;

/** One labelled control inside a FilterBar. */
export const FilterField: FC<FilterFieldProps> = memo(
    ({ label, children, width = 'normal' }) => (
        <label className={cn(styles.field, styles[width])}>
            <span className={styles.label}>{label}</span>
            {children}
        </label>
    ),
);
