import {
  Dexie,
  type EntityTable,
  type Transaction as DBTransaction,
} from 'dexie';
import { prepareBudgets, preparePots, prepareTransactions } from './seed';
import type { Transaction } from '../../features/transactions/transaction.types';
import type { Budget } from '../../features/budgets/budgets.types';
import type { Pot } from '../../features/pots/pots.types';

const db = new Dexie('finance') as Dexie & {
  transactions: EntityTable<Transaction, 'id'>;
  budgets: EntityTable<Budget, 'id'>;
  pots: EntityTable<Pot, 'id'>;
};

db.version(1).stores({
  transactions: 'id',
  budgets: 'id',
  pots: 'id',
});

db.on('populate', (tx: DBTransaction) => {
  const transactions = prepareTransactions();
  const budgets = prepareBudgets();
  const pots = preparePots();

  tx.table('transactions').bulkAdd(transactions);
  tx.table('budgets').bulkAdd(budgets);
  tx.table('pots').bulkAdd(pots);
});

export { db };
