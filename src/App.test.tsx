import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';
import { MemoryRouter } from 'react-router';

describe('App', () => {
  it('renders the main heading', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: /overview/i }),
    ).toBeInTheDocument();
  });
});
