import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { Pagination } from '../../features/transactions/components/Pagination/Pagination';
import { TransactionFilters } from '../../features/transactions/components/TransactionFilters/TransactionFilters';
import { TransactionList } from '../../features/transactions/components/TransactionList/TransactionList';
import { useTransactions } from '../../features/transactions/hooks/use-transactions';
import {
  categories,
  sortOptions,
  type SortOption,
} from '../../features/transactions/transaction-query';
import styles from './TransactionsPage.module.css';

const pageSize = 10;

export function TransactionsPage() {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortOption>('date-desc');
  const [params, setParams] = useSearchParams();
  const requestedCategory = params.get('category') ?? '';
  const category =
    categories.find((value) => value === requestedCategory) ?? '';
  const [pagination, setPagination] = useState({ category, page: 1 });
  const page = pagination.category === category ? pagination.page : 1;
  const setPage = (nextPage: number) =>
    setPagination({ category, page: nextPage });
  const state = useTransactions({ search, category, sort, page, pageSize });
  const visiblePage =
    state.status === 'success'
      ? state
      : state.status === 'loading'
        ? state.previousPage
        : undefined;
  const totalPages = Math.ceil((visiblePage?.totalCount ?? 0) / pageSize);

  // Reset pagination when a category change comes from browser history.
  if (pagination.category !== category) {
    setPagination({ category, page: 1 });
  }

  return (
    <>
      <h2>Transactions</h2>
      <TransactionFilters
        categories={categories}
        search={search}
        sort={sort}
        category={category}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        onSortChange={(value) => {
          if (sortOptions.some((option) => option === value))
            setSort(value as SortOption);
          setPage(1);
        }}
        onCategoryChange={(value) => {
          const next = new URLSearchParams(params);
          if (value) next.set('category', value);
          else next.delete('category');
          setParams(next);
        }}
      />
      {state.status === 'loading' && <p>Loading transactions</p>}
      {state.status === 'error' && (
        <p className={styles.error}>
          Could not load transactions: {state.error.message}
        </p>
      )}
      {state.status === 'success' &&
        (state.totalCount === 0 ? (
          <p>No transactions match your filters.</p>
        ) : (
          <TransactionList transactions={state.transactions} />
        ))}
      {visiblePage && totalPages > 0 && (
        <Pagination
          onChange={setPage}
          page={visiblePage.page}
          total={totalPages}
          pending={state.status === 'loading'}
        />
      )}
    </>
  );
}
