import { act, render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { MemoryRouter, useNavigate } from 'react-router';
import userEvent from '@testing-library/user-event';
import { db } from '../../shared/db/db';
import { transactionRepository } from '../../features/transactions/transaction-repository';
import { TransactionsPage } from './TransactionsPage';

afterEach(() => {
  vi.restoreAllMocks();
});

async function renderPendingPagination() {
  const user = userEvent.setup();
  type Page = Awaited<ReturnType<typeof transactionRepository.getPage>>;
  let deliver!: (page: Page) => void;
  const getPage = vi.spyOn(transactionRepository, 'getPage').mockImplementation(
    () =>
      new Promise<Page>((resolve) => {
        deliver = resolve;
      }),
  );
  const waitForRequest = (page: number) =>
    waitFor(() =>
      expect(getPage).toHaveBeenLastCalledWith(
        expect.objectContaining({ page }),
      ),
    );
  const complete = async (page: number) => {
    await waitForRequest(page);
    await act(async () => {
      deliver({ page, totalCount: 40, transactions: [] });
    });
    return screen.findByRole('button', { name: String(page), current: 'page' });
  };

  render(
    <MemoryRouter>
      <TransactionsPage />
    </MemoryRouter>,
  );
  await complete(1);
  return { user, waitForRequest, complete };
}

describe('TransactionsPage', () => {
  it('keeps focus on Next while the next page loads and after it renders', async () => {
    const { user, waitForRequest, complete } = await renderPendingPagination();
    const next = screen.getByRole('button', { name: 'Next' });
    next.focus();
    await user.keyboard('{Enter}');

    await waitForRequest(2);
    expect(screen.getByText('Loading transactions')).toBeInTheDocument();
    expect(next).toHaveFocus();

    const secondPage = await complete(2);
    expect(secondPage).toHaveAttribute('aria-current', 'page');
    expect(next).toBeEnabled();
    expect(next).toHaveFocus();
  });

  it('keeps keyboard focus on pagination through requests and at both boundaries', async () => {
    const { user, complete } = await renderPendingPagination();
    const advance = async (page: number) => {
      await user.keyboard('{Enter}');
      return complete(page);
    };

    const next = screen.getByRole('button', { name: 'Next' });
    next.focus();
    await advance(2);
    await advance(3);
    expect(next).toHaveFocus();
    expect(await advance(4)).toHaveFocus();
    expect(next).toBeDisabled();

    const prev = screen.getByRole('button', { name: 'Prev' });
    prev.focus();
    await advance(3);
    expect(prev).toHaveFocus();
    await advance(2);
    expect(prev).toHaveFocus();
    expect(await advance(1)).toHaveFocus();
    expect(prev).toBeDisabled();

    next.focus();
    await advance(2);
    prev.focus();
    await user.keyboard('{Enter}');
    const search = screen.getByRole('textbox', { name: 'Search transaction' });
    search.focus();
    await complete(1);
    expect(search).toHaveFocus();
  });

  it('keeps filter focus through loading and empty results', async () => {
    const user = userEvent.setup();
    const pending = vi
      .spyOn(transactionRepository, 'getPage')
      .mockImplementation(() => new Promise(() => {}));
    await act(async () => {
      render(
        <MemoryRouter>
          <TransactionsPage />
        </MemoryRouter>,
      );
    });
    const search = screen.getByRole('textbox', { name: 'Search transaction' });
    search.focus();
    await user.keyboard('no match');
    expect(search).toHaveValue('no match');
    expect(search).toHaveFocus();
    expect(screen.getByText('Loading transactions')).toBeInTheDocument();

    pending.mockResolvedValue({ page: 1, totalCount: 0, transactions: [] });
    await user.keyboard('!');
    expect(
      await screen.findByText('No transactions match your filters.'),
    ).toBeInTheDocument();
    expect(search).toHaveFocus();

    const category = screen.getByRole('combobox', { name: 'Category' });
    await user.selectOptions(category, 'Bills');
    await screen.findByText('No transactions match your filters.');
    expect(category).toHaveFocus();
    const sort = screen.getByRole('combobox', { name: 'Sort by' });
    await user.selectOptions(sort, 'name-asc');
    await screen.findByText('No transactions match your filters.');
    expect(sort).toHaveFocus();
  });

  it('should show "Loading transactions" while read is pending', () => {
    vi.spyOn(transactionRepository, 'getPage').mockImplementation(
      () => new Promise(() => {}),
    );
    render(
      <MemoryRouter>
        <TransactionsPage />
      </MemoryRouter>,
    );

    expect(screen.getByText('Loading transactions')).toBeInTheDocument();
  });

  it('should show an error when the read fails', async () => {
    vi.spyOn(transactionRepository, 'getPage').mockRejectedValue(
      new Error('Read transactions failed'),
    );
    render(
      <MemoryRouter>
        <TransactionsPage />
      </MemoryRouter>,
    );

    expect(
      await screen.findByText(
        'Could not load transactions: Read transactions failed',
      ),
    ).toBeInTheDocument();
  });
});

describe('transaction controls', () => {
  const transactions = Array.from({ length: 23 }, (_, index) => ({
    id: String(index).padStart(2, '0'),
    name: `Person ${String(index).padStart(2, '0')}`,
    category: index % 2 ? 'Bills' : 'General',
    date: new Date(Date.UTC(2024, 0, index + 1)).toISOString(),
    amount: index * 100 - 1000,
    recurring: false,
  }));

  beforeEach(async () => {
    await db.delete();
    await db.open();
    await db.transactions.clear();
    await db.transactions.bulkAdd(transactions);
  });

  afterEach(async () => {
    await db.delete();
  });

  it('searches beyond the current page and resets the page with filters available for no results', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <TransactionsPage />
      </MemoryRouter>,
    );
    expect(screen.getByLabelText('Sort by')).toHaveValue('date-desc');
    expect(await screen.findAllByRole('listitem')).toHaveLength(10);
    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('Person 22');
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await screen.findByRole('button', { name: '2', current: 'page' });
    const search = screen.getByRole('textbox', { name: 'Search transaction' });
    await user.type(search, 'Person 00');
    expect(await screen.findByText('Person 00')).toBeInTheDocument();
    expect(search).toHaveFocus();
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByText('Person 00')).toBeInTheDocument();
    expect(
      await screen.findByRole('button', { name: '1', current: 'page' }),
    ).toHaveAttribute('aria-current', 'page');
    await user.clear(search);
    expect(await screen.findByText('Person 22')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();
    await user.type(search, 'missing');
    expect(
      await screen.findByText('No transactions match your filters.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Category')).toBeInTheDocument();
  });

  it('resets to page 1 when browser history changes the category', async () => {
    function HistoryControls() {
      const navigate = useNavigate();
      return (
        <>
          <button onClick={() => navigate(-1)}>Back</button>
          <button onClick={() => navigate(1)}>Forward</button>
        </>
      );
    }

    const user = userEvent.setup();
    render(
      <MemoryRouter
        initialEntries={[
          '/transactions?category=General',
          '/transactions?category=Bills',
        ]}
        initialIndex={1}
      >
        <TransactionsPage />
        <HistoryControls />
      </MemoryRouter>,
    );

    const goToSecondPage = async () => {
      await user.click(await screen.findByRole('button', { name: 'Next' }));
      await screen.findByRole('button', { name: '2', current: 'page' });
    };
    expect(await screen.findByText('Person 21')).toBeInTheDocument();
    await goToSecondPage();
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(await screen.findByText('Person 22')).toBeInTheDocument();
    expect(screen.getByLabelText('Category')).toHaveValue('General');
    expect(
      screen.getByRole('button', { name: '1', current: 'page' }),
    ).toBeInTheDocument();

    await goToSecondPage();
    await user.click(screen.getByRole('button', { name: 'Forward' }));
    expect(await screen.findByText('Person 21')).toBeInTheDocument();
    expect(screen.getByLabelText('Category')).toHaveValue('Bills');
    expect(
      screen.getByRole('button', { name: '1', current: 'page' }),
    ).toBeInTheDocument();
  });

  it('paginates after combining category, search and sorting, including the partial last page', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/transactions?category=General']}>
        <TransactionsPage />
      </MemoryRouter>,
    );
    expect(screen.getByLabelText('Category')).toHaveValue('General');
    await user.selectOptions(screen.getByLabelText('Sort by'), 'name-asc');
    await user.type(
      screen.getByRole('textbox', { name: 'Search transaction' }),
      'Person',
    );
    expect((await screen.findAllByRole('listitem'))[0]).toHaveTextContent(
      'Person 00',
    );
    expect(screen.getByRole('button', { name: 'Prev' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    await user.selectOptions(screen.getByLabelText('Category'), 'Bills');
    expect(
      await screen.findByRole('button', { name: '1', current: 'page' }),
    ).toHaveAttribute('aria-current', 'page');
    expect((await screen.findAllByRole('listitem'))[0]).toHaveTextContent(
      'Person 01',
    );
    await user.selectOptions(screen.getByLabelText('Category'), '');
    expect((await screen.findAllByRole('listitem'))[0]).toHaveTextContent(
      'Person 00',
    );
    const search = screen.getByRole('textbox', { name: 'Search transaction' });
    await user.clear(search);
    expect(search).toHaveFocus();
    await user.selectOptions(screen.getByLabelText('Sort by'), 'date-desc');
    expect(await screen.findByText('Person 22')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '3' }));
    await screen.findByRole('button', { name: '3', current: 'page' });
    const lastPage = screen.getAllByRole('listitem');
    expect(lastPage).toHaveLength(3);
    expect(lastPage[0]).toHaveTextContent('Person 02');
    expect(lastPage[2]).toHaveTextContent('Person 00');
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });
});
