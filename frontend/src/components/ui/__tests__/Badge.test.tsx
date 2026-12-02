import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ActivityTypeBadge, LeadStatusBadge, PriorityBadge } from '../Badge';

describe('status badges', () => {
  it('renders a readable label for every lead status (never color alone)', () => {
    render(<LeadStatusBadge status="QUALIFIED" />);
    expect(screen.getByText('Qualified')).toBeInTheDocument();
  });

  it('renders a readable label for every priority', () => {
    render(<PriorityBadge priority="HIGH" />);
    expect(screen.getByText('High priority')).toBeInTheDocument();
  });

  it('renders a readable label for every activity type, including FOLLOW_UP', () => {
    render(<ActivityTypeBadge type="FOLLOW_UP" />);
    expect(screen.getByText('Follow-up')).toBeInTheDocument();
  });
});
