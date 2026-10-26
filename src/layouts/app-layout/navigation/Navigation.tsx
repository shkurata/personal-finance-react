import { NavLink } from 'react-router';
import styles from './Navigation.module.css';

export function Navigation() {
  return (
    <ul className={styles['nav-list']}>
      <h2 className={styles.header}>Finances</h2>
      <li className={styles['nav-link']}>
        <NavLink to="/">
          <img src="public/assets/images/icon-nav-overview.svg" />
          <span className={styles['link-text']}>Overview</span>
        </NavLink>
      </li>
      <li className={styles['nav-link']}>
        <NavLink to="/transactions">
          <img src="public/assets/images/icon-nav-transactions.svg" />
          <span className={styles['link-text']}>Transactions</span>
        </NavLink>
      </li>
      <li className={styles['nav-link']}>
        <NavLink to="/budgets">
          <img src="public/assets/images/icon-nav-budgets.svg" />
          <span className={styles['link-text']}>Budgets</span>
        </NavLink>
      </li>
      <li className={styles['nav-link']}>
        <NavLink to="/pots">
          <img src="public/assets/images/icon-nav-pots.svg" />
          <span className={styles['link-text']}>Pots</span>
        </NavLink>
      </li>
      <li className={styles['nav-link']}>
        <NavLink to="/recurring-bills">
          <img src="public/assets/images/icon-nav-recurring-bills.svg" />
          <span className={styles['link-text']}>Recurring Bills</span>
        </NavLink>
      </li>
    </ul>
  );
}
