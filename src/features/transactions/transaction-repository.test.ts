import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { db } from '../../shared/db/db';
import { transactionRepository } from './transaction-repository';
import type { Transaction } from './transaction.types';

const transaction: Transaction = {
  id: 'transaction-1',
  avatar: './assets/images/avatars/emma-richardson.jpg',
  name: 'Emma Richardson',
  category: 'General',
  date: '2024-08-19T14:23:11Z',
  amount: 7_550,
  recurring: false,
  demo: true,
};

describe('transactionRepository with Dexie', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
    await db.transactions.clear();
  });

  afterAll(async () => {
    await db.delete();
  });

  it('reads transactions stored in IndexedDB', async () => {
    await db.transactions.add(transaction);

    await expect(transactionRepository.getAll()).resolves.toEqual([
      transaction,
    ]);
  });

  it('returns an empty array when the table is empty', async () => {
    await expect(transactionRepository.getAll()).resolves.toEqual([]);
  });
});
