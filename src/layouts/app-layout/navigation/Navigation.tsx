import { NavLink } from 'react-router';
import styles from './Navigation.module.css';

export function Navigation() {
  return (
    <ul className={styles['nav-list']}>
      <h2 className={styles.header}>Finances</h2>
      <li className={styles['nav-link']}>
        <NavLink to="/" aria-label="Overview">
          <img src="/assets/images/icon-nav-overview.svg" alt="" />
          <span className={styles['link-text']} aria-hidden="true">
            Overview
          </span>
        </NavLink>
      </li>
      <li className={styles['nav-link']}>
        <NavLink to="/transactions" aria-label="Transactions">
          <img src="/assets/images/icon-nav-transactions.svg" alt="" />
          <span className={styles['link-text']} aria-hidden="true">
            Transactions
          </span>
        </NavLink>
      </li>
      <li className={styles['nav-link']}>
        <NavLink to="/budgets" aria-label="Budgets">
          <img src="/assets/images/icon-nav-budgets.svg" alt="" />
          <span className={styles['link-text']} aria-hidden="true">
            Budgets
          </span>
        </NavLink>
      </li>
      <li className={styles['nav-link']}>
        <NavLink to="/pots" aria-label="Pots">
          <img src="/assets/images/icon-nav-pots.svg" alt="" />
          <span className={styles['link-text']} aria-hidden="true">
            Pots
          </span>
        </NavLink>
      </li>
      <li className={styles['nav-link']}>
        <NavLink to="/recurring-bills" aria-label="Recurring Bills">
          <img src="/assets/images/icon-nav-recurring-bills.svg" alt="" />
          <span className={styles['link-text']} aria-hidden="true">
            Recurring Bills
          </span>
        </NavLink>
      </li>
    </ul>
  );
}
