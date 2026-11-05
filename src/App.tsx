import { Routes, Route } from 'react-router';
import { AppLayout } from './layouts/app-layout/AppLayout';
import { OverviewPage } from './pages/OverviewPage';
import { TransactionsPage } from './pages/TransactionsPage/TransactionsPage';
import { BudgetsPage } from './pages/BudgetsPage';
import { PotsPage } from './pages/PotsPage';
import { RecurringBillsPage } from './pages/RecurringBillsPage';

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<OverviewPage />} />
        <Route path="transactions" element={<TransactionsPage />} />
        <Route path="budgets" element={<BudgetsPage />} />
        <Route path="pots" element={<PotsPage />} />
        <Route path="recurring-bills" element={<RecurringBillsPage />} />
      </Route>
    </Routes>
  );
}

export default App;
