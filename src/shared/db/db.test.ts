import { Dexie } from 'dexie';
import { transactionRepository } from '../../features/transactions/transaction-repository';
import { describe, beforeEach, afterEach, it, expect, vi } from 'vitest';
import { db } from './db';
import * as seed from './seed';

function expectDateSchema() {
  expect(db.verno).toBe(3);
  expect(db.transactions.schema.indexes.map(({ name }) => name).sort()).toEqual(
    [
      'date',
      'amount',
      'name',
      '[category+date]',
      '[category+amount]',
      '[category+name]',
    ].sort(),
  );
}

describe('database initialization', () => {
  beforeEach(async () => {
    await db.delete();
  });

  afterEach(async () => {
    await db.delete();
  });

  it('seeds the 49 demo transactions', async () => {
    await db.open();

    expectDateSchema();
    const transactions = await db.transactions.toArray();
    expect(
      transactions.every(({ date }) => date === new Date(date).toISOString()),
    ).toBe(true);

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

describe('database version 3 transaction indexes', () => {
  afterEach(async () => {
    await db.delete();
  });

  it.each([1, 2])(
    'upgrades existing version %s transactions without reseeding',
    async (version) => {
      await db.delete();
      const legacy = new Dexie(db.name);
      legacy
        .version(1)
        .stores({ transactions: 'id', budgets: 'id', pots: 'id' });
      if (version === 2) {
        legacy.version(2).stores({
          transactions:
            'id, timestamp, amount, name, [category+timestamp], [category+amount], [category+name]',
        });
      }
      const earlier = {
        id: 'outside-demo',
        name: 'Legacy transaction',
        category: 'Bills',
        date: '2024-08-20T11:00:00Z',
        amount: -500,
        recurring: false,
      };
      const later = {
        ...earlier,
        id: 'later',
        date: '2024-08-20T11:00:00.100Z',
      };
      try {
        await legacy
          .table('transactions')
          .bulkAdd(
            [earlier, later].map((record) =>
              version === 2
                ? { ...record, timestamp: Date.parse(record.date) }
                : record,
            ),
          );
      } finally {
        legacy.close();
      }

      await db.open();
      expectDateSchema();
      const canonicalEarlier = { ...earlier, date: '2024-08-20T11:00:00.000Z' };
      expect(await db.transactions.toArray()).toEqual([
        later,
        canonicalEarlier,
      ]);
      const query = { search: '', page: 1, pageSize: 10 };
      await expect(
        transactionRepository.getPage({
          ...query,
          category: '',
          sort: 'date-asc',
        }),
      ).resolves.toEqual({
        transactions: [canonicalEarlier, later],
        totalCount: 2,
        page: 1,
      });
      await expect(
        transactionRepository.getPage({
          ...query,
          category: 'Bills',
          sort: 'date-desc',
        }),
      ).resolves.toEqual({
        transactions: [later, canonicalEarlier],
        totalCount: 2,
        page: 1,
      });
    },
  );
});
