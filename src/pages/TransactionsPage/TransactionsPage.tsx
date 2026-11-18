import { useState } from 'react';
import { Pagination } from '../../features/transactions/components/Pagination/Pagination';
import { TransactionFilters } from '../../features/transactions/components/TransactionFilters/TransactionFilters';
import { TransactionList } from '../../features/transactions/components/TransactionList/TransactionList';
import { useTransactions } from '../../features/transactions/hooks/use-transactions';
import styles from './TransactionsPage.module.css';

export function TransactionsPage() {
  const [page, setPage] = useState(1);
  const state = useTransactions();

  const handlePageChange = (page: number) => {
    setPage(page);
  };

  const getTotalPages = (transactionsLength: number) => {
    return Math.round(transactionsLength / 5);
  };

  const categories =
    state.status === 'success'
      ? [
          ...new Set(
            state.transactions.map((transaction) => transaction.category),
          ),
        ]
      : [];

  return (
    <>
      <h2>Transactions</h2>
      {state.status === 'loading' && <p>Loading transactions</p>}
      {state.status === 'error' && (
        <p className={styles.error}>
          Could not load transactions: {state.error.message}
        </p>
      )}
      {state.status === 'success' && (
        <>
          <TransactionFilters categories={categories} />
          <TransactionList transactions={state.transactions} />
          <Pagination
            onChange={handlePageChange}
            page={page}
            total={getTotalPages(state.transactions.length)}
          />
        </>
      )}
    </>
  );
}
