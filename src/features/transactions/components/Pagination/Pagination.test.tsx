import { useState } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Pagination } from './Pagination';

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderPagination(width: number, initialPage = 2, total = 5) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    media: query,
    matches: query === '(min-width: 48rem)' && width >= 768,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));

  function ControlledPagination() {
    const [page, setPage] = useState(initialPage);
    return (
      <Pagination
        page={page}
        total={total}
        pending={false}
        onChange={setPage}
      />
    );
  }

  render(<ControlledPagination />);

  const pagination = within(
    screen.getByRole('navigation', { name: 'Transaction pages' }),
  );

  return {
    pagination,
    pageSlots: () =>
      pagination
        .getAllByText(/^(\d+|…|\.\.\.)$/)
        .map((element) => element.textContent?.replace('...', '…')),
  };
}

describe('Pagination', () => {
  it('shows the Figma page 2 sequence with a non-interactive ellipsis on mobile', () => {
    const { pagination, pageSlots } = renderPagination(375);

    expect(
      pagination.getByRole('button', { name: '2', current: 'page' }),
    ).toBeInTheDocument();
    expect(pageSlots()).toEqual(['1', '2', '…', '5']);
    expect(
      pagination.getByText(/^(…|\.\.\.)$/).closest('button, a, [tabindex]'),
    ).toBeNull();
  });

  it('advances from page 2 to page 3 and updates the mobile slots', async () => {
    const user = userEvent.setup();
    const { pagination, pageSlots } = renderPagination(375);
    const next = pagination.getByRole('button', { name: /^next( page)?$/i });
    const previous = pagination.getByRole('button', {
      name: /^prev(ious( page)?)?$/i,
    });

    await user.click(next);

    expect(
      pagination.getByRole('button', { name: '3', current: 'page' }),
    ).toBeInTheDocument();
    expect(previous).toBeEnabled();
    expect(next).toBeEnabled();
    expect(pageSlots()).toEqual(['…', '3', '4', '5']);
  });

  it('returns from page 2 to page 1 and disables the previous arrow on mobile', async () => {
    const user = userEvent.setup();
    const { pagination, pageSlots } = renderPagination(375);
    const previous = pagination.getByRole('button', {
      name: /^prev(ious( page)?)?$/i,
    });

    await user.click(previous);

    expect(
      pagination.getByRole('button', { name: '1', current: 'page' }),
    ).toBeInTheDocument();
    expect(previous).toBeDisabled();
    expect(
      pagination.getByRole('button', { name: /^next( page)?$/i }),
    ).toBeEnabled();
    expect(pageSlots()).toEqual(['1', '2', '…', '5']);
  });

  it('shows all five page numbers at the tablet breakpoint', () => {
    const { pageSlots } = renderPagination(768);

    expect(pageSlots()).toEqual(['1', '2', '3', '4', '5']);
  });

  it('shows every page on mobile when four pages fit', () => {
    const { pageSlots } = renderPagination(375, 2, 4);

    expect(pageSlots()).toEqual(['1', '2', '3', '4']);
  });

  it('keeps the current page visible between two gaps on mobile', () => {
    const { pagination, pageSlots } = renderPagination(375, 4, 9);

    expect(pageSlots()).toEqual(['…', '4', '5', '…']);
    expect(
      pagination.getByRole('button', { name: '4', current: 'page' }),
    ).toBeInTheDocument();
  });
});
