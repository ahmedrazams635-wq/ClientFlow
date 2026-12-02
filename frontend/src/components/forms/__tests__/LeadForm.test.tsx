import { describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen } from '@testing-library/react';
import { LeadForm } from '../LeadForm';

describe('LeadForm', () => {
  it('requires a name before submitting', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    render(<LeadForm onSubmit={onSubmit} onCancel={vi.fn()} isSubmitting={false} />);

    await user.click(screen.getByRole('button', { name: /save lead/i }));

    expect(await screen.findByText(/name is required/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits with the entered values', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<LeadForm onSubmit={onSubmit} onCancel={vi.fn()} isSubmitting={false} />);

    await user.type(screen.getByLabelText(/^name$/i), 'Acme Corp');
    await user.click(screen.getByRole('button', { name: /save lead/i }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Acme Corp', status: 'NEW', priority: 'MEDIUM' }),
    );
  });

  it('disables the status field once a lead is closed (WON/LOST)', () => {
    render(
      <LeadForm
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
        isSubmitting={false}
        defaultValues={{ name: 'Acme Corp', status: 'WON', priority: 'HIGH' }}
        isExistingLead={{
          id: 1,
          name: 'Acme Corp',
          email: null,
          phone: null,
          company: null,
          source: null,
          status: 'WON',
          priority: 'HIGH',
          estimatedValue: null,
          notes: null,
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        }}
      />,
    );

    expect(screen.getByLabelText(/^status$/i)).toBeDisabled();
  });
});
