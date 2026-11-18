import type { ReactNode } from 'react';
import styles from './Pagination.module.css';

export type PaginationProps = {
  page: number;
  total: number;
  onChange: (page: number) => void;
};

export function Pagination({
  page,
  total,
  onChange,
}: PaginationProps): ReactNode {
  const handlePageClick = (nextPage: number) => {
    if (nextPage && nextPage <= total) {
      onChange(nextPage);
    }
  };

  const getVisualPages = () => {
    const maxVisiblePages = 5;
    const visibleCount = Math.min(maxVisiblePages, total);

    const centeredStart = page - Math.floor(visibleCount / 2);
    const lastPossibleStart = total - visibleCount + 1;

    const firstVisiblePage = Math.max(
      1,
      Math.min(centeredStart, lastPossibleStart),
    );

    const visualPages = Array.from(
      { length: visibleCount },
      (_, index) => firstVisiblePage + index,
    );

    return visualPages;
  };

  return (
    <div className={styles.pagination}>
      <button
        className={styles['direction-button']}
        type="button"
        disabled={page === 1}
        onClick={() => handlePageClick(page - 1)}
      >
        <span className={styles['icon-left']} aria-hidden="true" />
        Prev
      </button>

      <div className={styles.pages}>
        {getVisualPages().map((pageNumber) => (
          <button
            key={pageNumber}
            className={styles['page-button']}
            aria-current={pageNumber === page ? 'page' : undefined}
            type="button"
            onClick={() => handlePageClick(pageNumber)}
          >
            {pageNumber}
          </button>
        ))}
      </div>

      <button
        className={styles['direction-button']}
        type="button"
        disabled={page === total}
        onClick={() => handlePageClick(page + 1)}
      >
        <span className={styles['icon-right']} aria-hidden="true" />
        Next
      </button>
    </div>
  );
}
