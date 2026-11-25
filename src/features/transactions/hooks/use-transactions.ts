import { useEffect, useMemo, useState } from 'react';
import type { TransactionQuery, TransactionsState } from '../transaction.types';
import { transactionRepository } from '../transaction-repository';

export function useTransactions({
  search,
  category,
  sort,
  page,
  pageSize,
}: TransactionQuery): TransactionsState {
  const query = useMemo(
    () => ({ search, category, sort, page, pageSize }),
    [search, category, sort, page, pageSize],
  );
  const [result, setResult] = useState<{
    query: TransactionQuery;
    state: Exclude<TransactionsState, { status: 'loading' }>;
  }>();

  useEffect(() => {
    let active = true;
    transactionRepository.getPage(query).then(
      (data) => {
        if (active) setResult({ query, state: { status: 'success', ...data } });
      },
      (error: unknown) => {
        if (active) {
          setResult({
            query,
            state: {
              status: 'error',
              error:
                error instanceof Error
                  ? error
                  : new Error('Failed to load transactions'),
            },
          });
        }
      },
    );

    return () => {
      active = false;
    };
  }, [query]);

  if (result?.query === query) return result.state;

  // Only a pagination request can reuse the previous result's controls.
  if (
    result?.state.status === 'success' &&
    result.query.search === search &&
    result.query.category === category &&
    result.query.sort === sort &&
    result.query.pageSize === pageSize
  ) {
    return { status: 'loading', previousPage: result.state };
  }
  return { status: 'loading' };
}
