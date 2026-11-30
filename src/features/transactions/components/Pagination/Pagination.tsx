import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import styles from './Pagination.module.css';

export type PaginationProps = {
  page: number;
  total: number;
  pending: boolean;
  onChange: (page: number) => void;
};

const tabletQuery = '(min-width: 48rem)';

function getPageSlots(
  page: number,
  total: number,
  compact: boolean,
): (number | null)[] {
  if (compact && total > 4) {
    if (page <= 2) return [1, 2, null, total];
    if (page >= total - 2) return [null, total - 2, total - 1, total];
    return [null, page, page + 1, null];
  }

  const visibleCount = Math.min(5, total);
  const centeredStart = page - Math.floor(visibleCount / 2);
  const lastPossibleStart = total - visibleCount + 1;
  const firstVisiblePage = Math.max(
    1,
    Math.min(centeredStart, lastPossibleStart),
  );
  return Array.from(
    { length: visibleCount },
    (_, index) => firstVisiblePage + index,
  );
}

export function Pagination({
  page,
  total,
  pending,
  onChange,
}: PaginationProps): ReactNode {
  const [compact, setCompact] = useState(
    () => window.matchMedia?.(tabletQuery).matches === false,
  );
  const activePage = useRef<HTMLButtonElement>(null);
  const activatedDirection = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const tablet = window.matchMedia?.(tabletQuery);
    if (!tablet) return;

    const updateLayout = (event: MediaQueryListEvent) =>
      setCompact(!event.matches);
    tablet.addEventListener('change', updateLayout);
    return () => tablet.removeEventListener('change', updateLayout);
  }, []);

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

  const handleDirectionClick = (
    event: MouseEvent<HTMLButtonElement>,
    nextPage: number,
  ) => {
    const button = event.currentTarget;
    if (button === document.activeElement) {
      activatedDirection.current = button;
    }
    handlePageClick(nextPage);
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
        aria-label={compact ? 'Previous page' : undefined}
        disabled={page === 1}
        onBlur={clearDirectionOnBlur}
        onClick={(event) => handleDirectionClick(event, page - 1)}
      >
        <span className={styles['icon-left']} aria-hidden="true" />
        <span className={styles['direction-label']}>Prev</span>
      </button>

      <div className={styles.pages}>
        {getPageSlots(page, total, compact).map((slot, index) =>
          slot === null ? (
            <span
              key={`gap-${index}`}
              className={styles.ellipsis}
              aria-hidden="true"
            >
              …
            </span>
          ) : (
            <button
              key={slot}
              ref={slot === page ? activePage : undefined}
              className={styles['page-button']}
              aria-current={slot === page ? 'page' : undefined}
              type="button"
              onClick={() => handlePageClick(slot)}
            >
              {slot}
            </button>
          ),
        )}
      </div>

      <button
        className={styles['direction-button']}
        type="button"
        aria-label={compact ? 'Next page' : undefined}
        disabled={page === total}
        onBlur={clearDirectionOnBlur}
        onClick={(event) => handleDirectionClick(event, page + 1)}
      >
        <span className={styles['icon-right']} aria-hidden="true" />
        <span className={styles['direction-label']}>Next</span>
      </button>
    </nav>
  );
}
