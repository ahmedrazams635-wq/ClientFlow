import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import { Sidebar } from '../Sidebar';

describe('Sidebar navigation', () => {
  it('links to every main CRM section', () => {
    render(
      <MemoryRouter>
        <Sidebar mobileOpen onClose={vi.fn()} />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: /dashboard/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /^leads$/i })).toHaveAttribute('href', '/leads');
    expect(screen.getByRole('link', { name: /^contacts$/i })).toHaveAttribute('href', '/contacts');
    expect(screen.getByRole('link', { name: /^activities$/i })).toHaveAttribute('href', '/activities');
  });
});
