import { beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  TransactionPage,
  TransactionRepository,
} from '../transaction.types';
import { useTransactions } from './use-transactions';
import { act, renderHook, waitFor } from '@testing-library/react';

const { getPage } = vi.hoisted(() => ({
  getPage: vi.fn<TransactionRepository['getPage']>(),
}));

vi.mock(import('../transaction-repository'), () => ({
  transactionRepository: {
    getPage,
  },
}));

const transactions = [
  {
    id: 'transaction-1',
    avatar: '/assets/images/avatars/emma-richardson.jpg',
    name: 'Emma Richardson',
    category: 'General',
    date: '2024-08-19T14:23:11Z',
    amount: 7_550,
    recurring: false,
    demo: true,
  },
];

const query = {
  search: '',
  category: '',
  sort: 'date-desc',
  page: 1,
  pageSize: 10,
} as const;

const populated = { transactions, totalCount: 1, page: 1 };
const empty = { transactions: [], totalCount: 0, page: 1 };

describe('useTransactions', () => {
  beforeEach(() => {
    getPage.mockReset();
  });

  it('loads once when rerendered with the same query values', () => {
    getPage.mockReturnValue(new Promise(() => {}));
    const { result, rerender } = renderHook(() =>
      useTransactions({ ...query }),
    );

    expect(result.current).toEqual({ status: 'loading' });
    rerender();
    expect(getPage).toHaveBeenCalledExactlyOnceWith(query);
  });

  it.each([populated, empty])(
    'returns a page with $totalCount matches',
    async (data) => {
      getPage.mockResolvedValue(data);
      const { result } = renderHook(() => useTransactions(query));

      await waitFor(() =>
        expect(result.current).toEqual({ status: 'success', ...data }),
      );
    },
  );

  it.each([
    [
      new Error('Getting transactions failed'),
      new Error('Getting transactions failed'),
    ],
    [{ message: 'error' }, new Error('Failed to load transactions')],
  ])('reports a read error (%s)', async (error, expected) => {
    getPage.mockRejectedValue(error);
    const { result } = renderHook(() => useTransactions(query));

    await waitFor(() =>
      expect(result.current).toEqual({ status: 'error', error: expected }),
    );
    if (error instanceof Error && result.current.status === 'error') {
      expect(result.current.error).toBe(error);
    }
  });

  it.each(['success', 'error'])(
    'ignores a stale %s after the newer read finishes',
    async (outcome) => {
      let resolve!: (page: TransactionPage) => void;
      let reject!: (error: Error) => void;
      const earlier = new Promise<TransactionPage>((onResolve, onReject) => {
        resolve = onResolve;
        reject = onReject;
      });
      getPage.mockReturnValueOnce(earlier).mockResolvedValueOnce(populated);
      const { result, rerender } = renderHook(
        ({ search }) => useTransactions({ ...query, search }),
        { initialProps: { search: 'old' } },
      );
      expect(getPage).toHaveBeenLastCalledWith({ ...query, search: 'old' });

      rerender({ search: 'Emma' });
      expect(result.current).toEqual({ status: 'loading' });
      expect(getPage).toHaveBeenLastCalledWith({ ...query, search: 'Emma' });
      await waitFor(() =>
        expect(result.current).toEqual({ status: 'success', ...populated }),
      );

      await act(async () => {
        if (outcome === 'error') reject(new Error('Stale read'));
        else resolve(empty);
      });
      expect(result.current).toEqual({ status: 'success', ...populated });
    },
  );
});
