import { db } from '../../shared/db/db';
import type { Transaction, TransactionRepository } from './transaction.types';

async function getAllTransactions(): Promise<readonly Transaction[]> {
  return db.transactions.toArray();
}

export const transactionRepository: TransactionRepository = {
  getAll: getAllTransactions,
};
