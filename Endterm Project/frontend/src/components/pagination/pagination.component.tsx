import { memo, useCallback, type FC } from 'react';
import styles from './pagination.module.css';

type PaginationProps = Readonly<{
    page: number;
    pages: number;
    total: number;
    onChange: (page: number) => void;
}>;

export const Pagination: FC<PaginationProps> = memo(
    ({
        page,
        pages,
        total,
        onChange,
    }) => {
        const goBack = useCallback(
            (): void => onChange(page - 1),
            [onChange, page],
        );
        const goNext = useCallback(
            (): void => onChange(page + 1),
            [onChange, page],
        );

        if (total === 0) {
            return null;
        }

        return (
            <nav className={styles.pagination} aria-label="Pagination">
                <button
                    type="button"
                    className="btn btn-small"
                    disabled={page <= 1}
                    onClick={goBack}
                >
                    ← Previous
                </button>
                <span className={styles.info}>
                    Page {page} of {Math.max(pages, 1)} · {total} total
                </span>
                <button
                    type="button"
                    className="btn btn-small"
                    disabled={page >= pages}
                    onClick={goNext}
                >
                    Next →
                </button>
            </nav>
        );
    },
);
