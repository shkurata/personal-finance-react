import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TransactionList } from './TransactionList';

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
  {
    id: 'transaction-2',
    avatar: './assets/images/avatars/daniel-cutler.jpg',
    name: 'Daniel Cutler',
    category: 'General',
    date: '2024-08-20T14:23:11Z',
    amount: -4_230,
    recurring: false,
    demo: true,
  },
];

const { useTransactions } = vi.hoisted(() => ({
  useTransactions: vi.fn(),
}));

vi.mock(import('../../hooks/use-transactions'), () => ({
  useTransactions,
}));

afterEach(() => {
  useTransactions.mockReset();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe('TransactionList component', () => {
  it('should show "Loading transactions" while read is pending', () => {
    useTransactions.mockReturnValue({ status: 'loading' });
    render(<TransactionList />);

    expect(screen.getByText('Loading transactions')).toBeInTheDocument();
  });

  it('should show an error when the read fails', () => {
    useTransactions.mockReturnValue({
      status: 'error',
      error: new Error('Read transactions failed'),
    });
    render(<TransactionList />);

    expect(
      screen.getByText('Could not load transactions: Read transactions failed'),
    ).toBeInTheDocument();
  });

  it('should show "No transactions to show" when result is empty', () => {
    useTransactions.mockReturnValue({
      status: 'success',
      transactions: [],
    });
    render(<TransactionList />);

    expect(screen.getByText('No transactions to show')).toBeInTheDocument();
  });

  it('renders transactions correctly on success', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US');
    vi.stubEnv('TZ', 'Europe/Amsterdam');
    useTransactions.mockReturnValue({
      status: 'success',
      transactions,
    });
    render(<TransactionList />);

    const items = screen.getAllByRole('listitem');

    expect(items).toHaveLength(2);

    expect(items[0]).toHaveTextContent('Recipient or sender: Emma Richardson');
    expect(items[0]).toHaveTextContent('Category: General');
    expect(items[0]).toHaveTextContent('Amount: +€75.50');
    expect(items[0]).toHaveTextContent('Transaction Date: Aug 19, 2024');

    expect(items[1]).toHaveTextContent('Recipient or sender: Daniel Cutler');
    expect(items[1]).toHaveTextContent('Category: General');
    expect(items[1]).toHaveTextContent('Amount: -€42.30');
    expect(items[1]).toHaveTextContent('Transaction Date: Aug 20, 2024');
  });
});
