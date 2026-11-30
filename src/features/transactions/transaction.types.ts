import type { SortOption } from './transaction-query';
import type { BaseEntity, Money } from '../../shared/types/base-entity';

export interface Transaction extends BaseEntity {
  avatar?: string;
  name: string;
  category: string;
  date: string;
  amount: Money;
  recurring: boolean;
}

export interface TransactionQuery {
  search: string;
  category: string;
  sort: SortOption;
  page: number;
  pageSize: number;
}

export interface TransactionPage {
  transactions: readonly Transaction[];
  totalCount: number;
  page: number;
}

export interface TransactionRepository {
  getPage(query: TransactionQuery): Promise<TransactionPage>;
}

export type TransactionsState =
  | { status: 'loading'; previousPage?: TransactionPage }
  | { status: 'error'; error: Error }
  | ({ status: 'success' } & TransactionPage);
