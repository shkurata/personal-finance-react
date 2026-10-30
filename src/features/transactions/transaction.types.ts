import type { BaseEntity, Money } from '../../shared/types/base-entity';

export interface Transaction extends BaseEntity {
  avatar?: string;
  name: string;
  category: string;
  date: string;
  amount: Money;
  recurring: boolean;
}

export interface TransactionRepository {
  getAll(): Promise<readonly Transaction[]>;
}

export type TransactionsState =
  | { status: 'loading' }
  | { status: 'error'; error: Error }
  | { status: 'success'; transactions: readonly Transaction[] };
