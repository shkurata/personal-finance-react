import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { TransactionsPage } from './TransactionsPage';

const { useTransactions } = vi.hoisted(() => ({
  useTransactions: vi.fn(),
}));

vi.mock(import('../../features/transactions/hooks/use-transactions'), () => ({
  useTransactions,
}));

afterEach(() => {
  useTransactions.mockReset();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe('TransactionsPage', () => {
  it('should show "Loading transactions" while read is pending', () => {
    useTransactions.mockReturnValue({ status: 'loading' });
    render(<TransactionsPage />);

    expect(screen.getByText('Loading transactions')).toBeInTheDocument();
  });

  it('should show an error when the read fails', () => {
    useTransactions.mockReturnValue({
      status: 'error',
      error: new Error('Read transactions failed'),
    });
    render(<TransactionsPage />);

    expect(
      screen.getByText('Could not load transactions: Read transactions failed'),
    ).toBeInTheDocument();
  });
});
