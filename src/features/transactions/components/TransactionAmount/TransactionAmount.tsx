import { formatAmount } from '../../../../shared/money/money';
import styles from './TransactionAmount.module.css';

export function TransactionAmount({
  amount,
}: {
  amount: number;
}): React.ReactElement {
  return (
    <span className={amount > 0 ? styles.positive : ''}>
      {formatAmount(amount / 100, true)}
    </span>
  );
}
