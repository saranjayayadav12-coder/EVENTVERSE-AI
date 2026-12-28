import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Badge } from '../src/components/ui/Badge.js';
import { Button } from '../src/components/ui/Button.js';
import { Card } from '../src/components/ui/Card.js';
import { Input } from '../src/components/ui/Input.js';

describe('Design system UI primitives', () => {
  it('renders Button with explicit type=button default and variant class', () => {
    render(<Button variant="secondary">Save draft</Button>);
    const button = screen.getByRole('button', { name: 'Save draft' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveClass('ev-btn-secondary');
  });

  it('renders Card as a semantic section', () => {
    render(
      <Card aria-label="Status card">
        <p>Operational details</p>
      </Card>,
    );
    expect(screen.getByRole('region', { name: 'Status card' })).toBeInTheDocument();
  });

  it('pairs colour with a textual prefix on Badge for non-colour status cues', () => {
    render(<Badge tone="danger">Offline</Badge>);
    expect(screen.getByText('[Alert]')).toBeInTheDocument();
    expect(screen.getByText('Offline')).toBeInTheDocument();
  });

  it('associates Input label, hint, and error message accessibly', () => {
    render(
      <Input label="Event name" hint="Visible to participants" error="Event name is required" />,
    );
    const input = screen.getByLabelText('Event name');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Visible to participants Event name is required');
    expect(screen.getByRole('alert')).toHaveTextContent('Event name is required');
  });
});
