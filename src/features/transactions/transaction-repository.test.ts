import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { db } from '../../shared/db/db';
import { transactionRepository } from './transaction-repository';
import type { SortOption } from './transaction-query';
import type { Transaction, TransactionQuery } from './transaction.types';

const transaction: Transaction = {
  id: 'transaction-1',
  avatar: '/assets/images/avatars/emma-richardson.jpg',
  name: 'Emma Richardson',
  category: 'General',
  date: '2024-08-19T14:23:11.000Z',
  amount: 7_550,
  recurring: false,
  demo: true,
};

const query: TransactionQuery = {
  search: '',
  category: '',
  sort: 'date-desc',
  page: 1,
  pageSize: 10,
};
const sortFixture: readonly Transaction[] = Object.freeze([
  {
    id: 'b',
    name: 'bravo',
    category: 'Bills',
    date: '2024-08-03T00:00:00.000Z',
    amount: -300,
    recurring: false,
  },
  {
    id: 'a',
    name: 'Alpha',
    category: 'General',
    date: '2024-08-02T00:00:00.000Z',
    amount: 100,
    recurring: false,
  },
  {
    id: 'c',
    name: 'Écho',
    category: 'Bills',
    date: '2024-08-01T00:00:00.000Z',
    amount: -200,
    recurring: false,
  },
]);

describe('transactionRepository with Dexie', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
    await db.transactions.clear();
  });

  afterAll(async () => {
    await db.delete();
  });

  it.each<[SortOption, string[]]>([
    ['date-desc', ['b', 'a', 'c']],
    ['date-asc', ['c', 'a', 'b']],
    ['name-asc', ['a', 'b', 'c']],
    ['name-desc', ['c', 'b', 'a']],
    ['amount-desc', ['a', 'c', 'b']],
    ['amount-asc', ['b', 'c', 'a']],
  ])(
    'returns the indexed page for %s and preserves stored records',
    async (sort, expected) => {
      await db.transactions.bulkAdd(sortFixture);
      const first = await transactionRepository.getPage({
        ...query,
        sort,
        pageSize: 2,
      });
      const last = await transactionRepository.getPage({
        ...query,
        sort,
        pageSize: 2,
        page: 9,
      });
      expect(first).toMatchObject({ totalCount: 3, page: 1 });
      expect(first.transactions.map(({ id }) => id)).toEqual(
        expected.slice(0, 2),
      );
      expect(last).toMatchObject({ totalCount: 3, page: 2 });
      expect(last.transactions.map(({ id }) => id)).toEqual(expected.slice(2));
      expect(await db.transactions.toArray()).toEqual([
        sortFixture[1],
        sortFixture[0],
        sortFixture[2],
      ]);
    },
  );

  it('combines category, trimmed substring search and sorting with an exact count', async () => {
    await db.transactions.bulkAdd([
      transaction,
      { ...transaction, id: 'other', name: 'RICHARD', amount: 200 },
      { ...transaction, id: 'bills', category: 'Bills' },
      { ...transaction, id: 'accent', name: 'ÉmMa' },
    ]);
    for (const sort of ['amount-asc', 'name-desc'] as const) {
      const result = await transactionRepository.getPage({
        ...query,
        category: 'General',
        search: ' RiCh ',
        pageSize: 1,
        sort,
      });
      expect(result).toEqual({
        transactions: [
          { ...transaction, id: 'other', name: 'RICHARD', amount: 200 },
        ],
        totalCount: 2,
        page: 1,
      });
      await expect(
        transactionRepository.getPage({
          ...query,
          category: 'General',
          search: ' RiCh ',
          pageSize: 1,
          sort,
          page: 2,
        }),
      ).resolves.toEqual({
        transactions: [transaction],
        totalCount: 2,
        page: 2,
      });
    }
    await expect(
      transactionRepository.getPage({ ...query, search: ' éMm ' }),
    ).resolves.toMatchObject({
      transactions: [{ id: 'accent' }],
      totalCount: 1,
      page: 1,
    });
    await expect(
      transactionRepository.getPage({ ...query, search: 'missing', page: 5 }),
    ).resolves.toEqual({
      transactions: [],
      totalCount: 0,
      page: 1,
    });
  });

  it.each([
    'name-asc',
    'name-desc',
    'amount-asc',
    'amount-desc',
    'date-asc',
    'date-desc',
  ] as const)(
    'pages through tied %s values without gaps or repeats',
    async (sort) => {
      const ids = ['a', 'A', 'á', 'b', 'B', 'c', 'd', 'e', 'f', 'g', 'h', 'i'];
      await db.transactions.bulkAdd([
        ...ids.map((id) => ({ ...transaction, id })),
        { ...transaction, id: 'other-category', category: 'Bills' },
        { ...transaction, id: 'other-name', name: 'Someone else' },
      ]);

      const readAllPages = async () => {
        const results = [];
        for (const page of [1, 2, 3]) {
          const result = await transactionRepository.getPage({
            ...query,
            sort,
            category: 'General',
            search: 'rich',
            pageSize: 5,
            page,
          });
          expect(result).toMatchObject({ totalCount: ids.length, page });
          expect(result.transactions).toHaveLength(page === 3 ? 2 : 5);
          results.push(...result.transactions.map(({ id }) => id));
        }
        return results;
      };

      const firstRun = await readAllPages();
      expect(firstRun.toSorted()).toEqual(ids.toSorted());
      expect(await readAllPages()).toEqual(firstRun);
    },
  );

  it.each([
    ['name-asc', ['Zulu', 'alpha', 'bravo', 'Åsa', 'Écho']],
    ['name-desc', ['Écho', 'Åsa', 'bravo', 'alpha', 'Zulu']],
  ] as const)('uses native string order for %s', async (sort, expected) => {
    await db.transactions.bulkAdd(
      ['Zulu', 'Åsa', 'bravo', 'Écho', 'alpha'].map((name) => ({
        ...transaction,
        name,
        id: name,
      })),
    );
    const first = await transactionRepository.getPage({
      ...query,
      sort,
      pageSize: 3,
    });
    const second = await transactionRepository.getPage({
      ...query,
      sort,
      page: 2,
      pageSize: 3,
    });
    expect(first.transactions.map(({ name }) => name)).toEqual(
      expected.slice(0, 3),
    );
    expect(second.transactions.map(({ name }) => name)).toEqual(
      expected.slice(3),
    );
  });
});
