import { TransactionFilters } from '../../features/transactions/components/TransactionFilters/TransactionFilters';
import { TransactionList } from '../../features/transactions/components/TransactionList/TransactionList';
import { useTransactions } from '../../features/transactions/hooks/use-transactions';
import styles from './TransactionsPage.module.css';

export function TransactionsPage() {
  const state = useTransactions();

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
        </>
      )}
    </>
  );
}
