import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';
import { MemoryRouter } from 'react-router';
import userEvent from '@testing-library/user-event';

describe('App', () => {
  it('renders the default heading', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: /overview/i }),
    ).toBeInTheDocument();
  });

  it('navigates to transactions when clicked on transactions link', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    const transactionsLink = screen.getByRole('link', {
      name: /transactions/i,
    });
    await user.click(transactionsLink);
    const transactionsHeading = screen.getByRole('heading', {
      name: /transactions/i,
    });
    expect(transactionsHeading).toBeInTheDocument();
  });

  it('navigates to budgets when clicked on budgets link', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    const budgetsLink = screen.getByRole('link', {
      name: /budgets/i,
    });
    await user.click(budgetsLink);
    const budgetsHeading = screen.getByRole('heading', {
      name: /budgets/i,
    });
    expect(budgetsHeading).toBeInTheDocument();
  });

  it('navigates to pots when clicked on pots link', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    const potsLink = screen.getByRole('link', {
      name: /pots/i,
    });
    await user.click(potsLink);
    const potsHeading = screen.getByRole('heading', {
      name: /pots/i,
    });
    expect(potsHeading).toBeInTheDocument();
  });

  it('navigates to recurring bills when clicked on recurring bills link', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    const recurringBillsLink = screen.getByRole('link', {
      name: /recurring bills/i,
    });
    await user.click(recurringBillsLink);
    const recurringBillsHeading = screen.getByRole('heading', {
      name: /recurring bills/i,
    });
    expect(recurringBillsHeading).toBeInTheDocument();
  });
});
