import { memo, type FC } from 'react';
import { cn } from '../../utils/class-names.util';
import styles from './tabs.module.css';

export type TabOption = Readonly<{ value: string; label: string }>;

type TabsProps = Readonly<{
    label: string;
    options: ReadonlyArray<TabOption>;
    value: string;
    onChange: (value: string) => void;
}>;

/** Segmented control; the selected value usually lives in the URL. */
export const Tabs: FC<TabsProps> = memo(
    ({ label, options, value, onChange }: TabsProps) => (
        <div className={styles.tabs} role="tablist" aria-label={label}>
            {options.map(
                (option) => (
                    <button
                        key={option.value}
                        type="button"
                        role="tab"
                        aria-selected={option.value === value}
                        className={cn(
                            styles.tab,
                            option.value === value && styles.active,
                        )}
                        onClick={(): void => onChange(option.value)}
                    >
                        {option.label}
                    </button>
                ),
            )}
        </div>
    ),
);
