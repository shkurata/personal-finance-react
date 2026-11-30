import {
  Dexie,
  type EntityTable,
  type Transaction as DBTransaction,
} from 'dexie';
import { prepareBudgets, preparePots, prepareTransactions } from './seed';
import type { Transaction } from '../../features/transactions/transaction.types';
import type { Budget } from '../../features/budgets/budgets.types';
import type { Pot } from '../../features/pots/pots.types';
import { isValidDateString } from '../../features/transactions/transaction-validation';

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

// Retain the historical schema for databases that already opened version 2.
db.version(2).stores({
  transactions:
    'id, timestamp, amount, name, [category+timestamp], [category+amount], [category+name]',
});

db.version(3)
  .stores({
    transactions:
      'id, date, amount, name, [category+date], [category+amount], [category+name]',
  })
  .upgrade((tx) =>
    tx
      .table<Transaction & { timestamp?: number }>('transactions')
      .toCollection()
      .modify((record) => {
        if (isValidDateString(record.date)) {
          record.date = new Date(record.date).toISOString();
        }
        delete record.timestamp;
      }),
  );

db.on('populate', (tx: DBTransaction) => {
  const transactions = prepareTransactions();
  const budgets = prepareBudgets();
  const pots = preparePots();

  tx.table('transactions').bulkAdd(transactions);
  tx.table('budgets').bulkAdd(budgets);
  tx.table('pots').bulkAdd(pots);
});

export { db };
