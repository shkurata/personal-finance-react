import { describe, expect, it, vi } from 'vitest';
import { useTransactions } from './use-transactions';
import { renderHook, waitFor } from '@testing-library/react';

const { getAllTransactions } = vi.hoisted(() => ({
  getAllTransactions: vi.fn(),
}));

vi.mock(import('../transaction-repository'), () => ({
  transactionRepository: {
    getAll: getAllTransactions,
  },
}));

const transactions = [
  {
    id: 'transaction-1',
    avatar: './assets/images/avatars/emma-richardson.jpg',
    name: 'Emma Richardson',
    category: 'General',
    date: '2024-08-19T14:23:11Z',
    amount: 7_550,
    recurring: false,
    demo: true,
  },
];

describe('useTransactions', () => {
  it('should start with status loading when repository read is pending', () => {
    getAllTransactions.mockImplementationOnce(() => new Promise(() => {}));
    const { result } = renderHook(() => useTransactions());

    expect(result.current).toEqual({
      status: 'loading',
    });
  });

  it('should return success with the transactions when the read resolves', async () => {
    getAllTransactions.mockResolvedValueOnce(transactions);
    const { result } = renderHook(() => useTransactions());

    await waitFor(() => {
      expect(result.current).toEqual({
        status: 'success',
        transactions,
      });
    });
  });

  it('should return success with an empty array when the read resolves', async () => {
    getAllTransactions.mockResolvedValueOnce([]);
    const { result } = renderHook(() => useTransactions());

    await waitFor(() => {
      expect(result.current).toEqual({
        status: 'success',
        transactions: [],
      });
    });
  });

  it('should return error when the read rejects, preserving an Error', async () => {
    const transactionsError = new Error('Getting transactions failed');
    getAllTransactions.mockRejectedValueOnce(transactionsError);
    const { result } = renderHook(() => useTransactions());

    await waitFor(() => {
      if (result.current.status !== 'error') {
        throw new Error('Expected an error state');
      }

      expect(result.current.error).toBe(transactionsError);
    });
  });

  it('should return error when the read rejects, converting a non-Error rejection to the fallback error', async () => {
    getAllTransactions.mockRejectedValueOnce({ message: 'error' });
    const { result } = renderHook(() => useTransactions());

    await waitFor(() => {
      expect(result.current).toEqual({
        status: 'error',
        error: new Error('Failed to load transactions'),
      });
    });
  });
});
