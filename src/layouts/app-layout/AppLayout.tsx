import { Outlet } from 'react-router';
import { Navigation } from './navigation/Navigation';
import styles from './AppLayout.module.css';

export function AppLayout() {
  return (
    <div className={styles.layout}>
      <nav className={styles.navigation}>
        <Navigation />
      </nav>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
