import styles from "./pagination.module.css";

interface PaginationProps {
  page: number;
  pages: number;
  total: number;
  onChange: (page: number) => void;
}

export function Pagination({ page, pages, total, onChange }: PaginationProps) {
  if (total === 0) return null;
  return (
    <nav className={styles.pagination} aria-label="Pagination">
      <button type="button" className="btn btn-small" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        ← Previous
      </button>
      <span className={styles.info}>
        Page {page} of {Math.max(pages, 1)} · {total} total
      </span>
      <button type="button" className="btn btn-small" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Next →
      </button>
    </nav>
  );
}
