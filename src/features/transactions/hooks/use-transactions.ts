import { useEffect, useState } from 'react';
import type { TransactionsState } from '../transaction.types';
import { transactionRepository } from '../transaction-repository';

export function useTransactions(): TransactionsState {
  const [state, setState] = useState<TransactionsState>({ status: 'loading' });

  useEffect(() => {
    let ignore = false;

    transactionRepository
      .getAll()
      .then((transactions) => {
        if (ignore) return;

        setState({ status: 'success', transactions });
      })
      .catch((error: unknown) => {
        if (ignore) return;

        setState({
          status: 'error',
          error:
            error instanceof Error
              ? error
              : new Error('Failed to load transactions'),
        });
      });

    return () => {
      ignore = true;
    };
  }, []);

  return state;
}
