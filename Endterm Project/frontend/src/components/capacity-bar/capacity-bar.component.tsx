import { memo, type FC } from 'react';
import { cn } from '../../utils/class-names.util';
import styles from './capacity-bar.module.css';

type CapacityBarProps = Readonly<{
    taken: number;
    capacity: number;
}>;

/** "7 / 10 players" with a progress bar that turns orange when the game is full. */
export const CapacityBar: FC<CapacityBarProps> = memo(
    ({ taken, capacity }) => {
        const percent =
            capacity > 0
                ? Math.min(100, Math.round((taken / capacity) * 100))
                : 0;
        const isFull = taken >= capacity;

        return (
            <div className={styles.wrap}>
                <div
                    className={styles.track}
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={capacity}
                    aria-valuenow={taken}
                    aria-label="Players joined"
                >
                    <div
                        className={cn(styles.fill, isFull && styles.full)}
                        style={{ width: `${percent}%` }}
                    />
                </div>
                <span className={styles.label}>
                    {taken} / {capacity} players
                </span>
            </div>
        );
    },
);
