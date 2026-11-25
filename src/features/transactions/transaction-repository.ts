import { Dexie } from 'dexie';
import { db } from '../../shared/db/db';
import type {
  TransactionPage,
  TransactionQuery,
  TransactionRepository,
} from './transaction.types';

const sortIndexes = {
  'date-desc': 'date',
  'date-asc': 'date',
  'name-asc': 'name',
  'name-desc': 'name',
  'amount-desc': 'amount',
  'amount-asc': 'amount',
} satisfies Record<TransactionQuery['sort'], string>;

function clampPage({ page, pageSize }: TransactionQuery, totalCount: number) {
  return Math.min(
    Math.max(1, page),
    Math.max(1, Math.ceil(totalCount / pageSize)),
  );
}

async function getPage(query: TransactionQuery): Promise<TransactionPage> {
  if (
    !Number.isSafeInteger(query.page) ||
    !Number.isSafeInteger(query.pageSize) ||
    query.pageSize < 1
  ) {
    throw new RangeError(
      'Page must be an integer and page size must be a positive integer',
    );
  }

  const { category, sort, pageSize } = query;
  const search = query.search.trim().toLowerCase();
  const index = sortIndexes[sort];

  return db.transaction('r', db.transactions, async () => {
    const matches = category
      ? db.transactions
          .where(`[category+${index}]`)
          .between(
            [category, Dexie.minKey],
            [category, Dexie.maxKey],
            true,
            true,
          )
      : db.transactions.orderBy(index);

    if (search) {
      matches.filter(({ name }) => name.toLowerCase().includes(search));
    }

    const totalCount = await matches.count();
    const page = clampPage(query, totalCount);
    if (totalCount === 0) return { transactions: [], totalCount, page };

    if (sort.endsWith('-desc')) matches.reverse();
    const transactions = await matches
      .offset((page - 1) * pageSize)
      .limit(pageSize)
      .toArray();
    return { transactions, totalCount, page };
  });
}

export const transactionRepository: TransactionRepository = { getPage };
