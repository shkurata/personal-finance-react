import { describe, beforeEach, afterEach, it, expect, vi } from 'vitest';
import { db } from './db';
import * as seed from './seed';

describe('database initialization', () => {
  beforeEach(async () => {
    await db.delete();
  });

  afterEach(async () => {
    await db.delete();
  });

  it('seeds the 49 demo transactions', async () => {
    await db.open();

    const transactions = await db.transactions.toArray();

    expect(transactions).toHaveLength(49);
    expect(transactions.every(({ id }) => id.length > 0)).toBe(true);
    expect(transactions.every(({ demo }) => demo === true)).toBe(true);
  });

  it('does not reseed when the database is reopened', async () => {
    await db.open();
    const originalTransactions = await db.transactions.toArray();

    db.close();
    await db.open();

    const reopenedTransactions = await db.transactions.toArray();

    expect(reopenedTransactions).toHaveLength(49);
    expect(reopenedTransactions.map(({ id }) => id)).toEqual(
      originalTransactions.map(({ id }) => id),
    );
  });

  it('preserves changes when the database is reopened', async () => {
    await db.open();

    const transaction = await db.transactions.toCollection().first();
    expect(transaction).toBeDefined();

    await db.transactions.update(transaction!.id, {
      name: 'Updated name',
    });

    db.close();
    await db.open();

    const reopened = await db.transactions.get(transaction!.id);
    expect(reopened?.name).toBe('Updated name');
  });

  it('aborts initialization when seed preparation fails', async () => {
    const prepareBudgets = vi
      .spyOn(seed, 'prepareBudgets')
      .mockImplementation(() => {
        throw new Error('Invalid budget seed data');
      });

    try {
      await expect(db.open()).rejects.toThrow('Invalid budget seed data');
    } finally {
      prepareBudgets.mockRestore();
    }

    await db.open();

    expect(await db.transactions.count()).toBe(49);
    expect(await db.budgets.count()).toBeGreaterThan(0);
  });
});
