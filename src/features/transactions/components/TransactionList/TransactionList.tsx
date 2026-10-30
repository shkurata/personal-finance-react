import { formatDate } from '../../../../shared/time/time';
import { useTransactions } from '../../hooks/use-transactions';
import type { Transaction } from '../../transaction.types';
import { TransactionAmount } from '../TransactionAmount/TransactionAmount';
import styles from './TransactionList.module.css';

export function TransactionList(): React.ReactNode {
  const state = useTransactions();

  if (state.status === 'loading') {
    return <p>Loading transactions</p>;
  }

  if (state.status === 'error') {
    return (
      <p className={styles.error}>
        Could not load transactions: {state.error.message}
      </p>
    );
  }

  if (state.transactions.length === 0) {
    return <p>No transactions to show</p>;
  }

  return (
    <section>
      <header className={styles.header} aria-hidden="true">
        <span className={styles.recipient}>Recipient/Sender</span>
        <span className={styles.category}>Category</span>
        <span className={styles.date}>Transaction Date</span>
        <span className={styles.amount}>Amount</span>
      </header>
      <ul className={styles.transactions}>
        {state.transactions.map((tr: Transaction) => (
          <li className={styles.transaction} key={tr.id}>
            <img className={styles.avatar} src={tr.avatar} alt="" />
            <span className={styles.recipient}>
              <span className={styles['visually-hidden']}>
                Recipient or sender:{' '}
              </span>
              {tr.name}
            </span>
            <span className={styles.category}>
              <span className={styles['visually-hidden']}>Category: </span>
              {tr.category}
            </span>
            <time className={styles.date} dateTime={tr.date}>
              <span className={styles['visually-hidden']}>
                Transaction Date:{' '}
              </span>
              {formatDate(tr.date)}
            </time>
            <span className={styles.amount}>
              <span className={styles['visually-hidden']}>Amount: </span>
              <TransactionAmount amount={tr.amount} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
