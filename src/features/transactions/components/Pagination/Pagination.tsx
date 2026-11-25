import {
  useLayoutEffect,
  useRef,
  type FocusEvent,
  type ReactNode,
} from 'react';
import styles from './Pagination.module.css';

export type PaginationProps = {
  page: number;
  total: number;
  pending: boolean;
  onChange: (page: number) => void;
};

export function Pagination({
  page,
  total,
  pending,
  onChange,
}: PaginationProps): ReactNode {
  const activePage = useRef<HTMLButtonElement>(null);
  const activatedDirection = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    if (pending) return;

    const button = activatedDirection.current;
    activatedDirection.current = null;
    // A browser may blur the direction button as soon as it is disabled.
    if (
      button?.disabled &&
      (document.activeElement === button ||
        document.activeElement === document.body)
    ) {
      activePage.current?.focus();
    }
  }, [page, total, pending]);

  const clearDirectionOnBlur = (event: FocusEvent<HTMLButtonElement>) => {
    if (event.relatedTarget || !event.currentTarget.disabled) {
      activatedDirection.current = null;
    }
  };

  const handlePageClick = (nextPage: number) => {
    if (nextPage >= 1 && nextPage <= total) {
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
    <nav
      className={styles.pagination}
      aria-label="Transaction pages"
      aria-busy={pending}
    >
      <button
        className={styles['direction-button']}
        type="button"
        disabled={page === 1}
        onBlur={clearDirectionOnBlur}
        onClick={(event) => {
          if (event.currentTarget === document.activeElement) {
            activatedDirection.current = event.currentTarget;
          }
          handlePageClick(page - 1);
        }}
      >
        <span className={styles['icon-left']} aria-hidden="true" />
        Prev
      </button>

      <div className={styles.pages}>
        {getVisualPages().map((pageNumber) => (
          <button
            key={pageNumber}
            ref={pageNumber === page ? activePage : undefined}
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
        onBlur={clearDirectionOnBlur}
        onClick={(event) => {
          if (event.currentTarget === document.activeElement) {
            activatedDirection.current = event.currentTarget;
          }
          handlePageClick(page + 1);
        }}
      >
        <span className={styles['icon-right']} aria-hidden="true" />
        Next
      </button>
    </nav>
  );
}
