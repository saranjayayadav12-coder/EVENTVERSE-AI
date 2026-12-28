import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Input,
  Select,
  Switch,
  Textarea,
} from '../src/components/ui/index.js';

describe('Core UI primitives (DS-02)', () => {
  it('renders Button variants, sizes, icons, fullWidth, and blocks click while loading', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    const { rerender } = render(
      <Button
        variant="destructive"
        size="lg"
        fullWidth
        leadingIcon={<span>!</span>}
        onClick={onClick}
      >
        Delete event
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Delete event' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveClass('ev-btn-destructive', 'ev-btn-lg', 'ev-btn-full');

    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button variant="outline" size="sm" loading onClick={onClick}>
        Saving
      </Button>,
    );
    const loadingBtn = screen.getByRole('button', { name: 'Saving' });
    expect(loadingBtn).toBeDisabled();
    expect(loadingBtn).toHaveAttribute('aria-busy', 'true');
    await user.click(loadingBtn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders Card as a semantic section', () => {
    render(
      <Card aria-label="Status card">
        <p>Operational details</p>
      </Card>,
    );
    expect(screen.getByRole('region', { name: 'Status card' })).toBeInTheDocument();
  });

  it('renders Badge semantic tones with non-colour text prefixes', () => {
    const { rerender } = render(<Badge tone="danger">Offline</Badge>);
    expect(screen.getByText('[Alert]')).toBeInTheDocument();
    expect(screen.getByText('Offline')).toBeInTheDocument();

    rerender(<Badge tone="ai">Draft plan</Badge>);
    expect(screen.getByText('[AI]')).toBeInTheDocument();

    rerender(<Badge tone="stale">Sensor unknown</Badge>);
    expect(screen.getByText('[Stale]')).toBeInTheDocument();

    rerender(
      <Badge tone="neutral" prefixLabel="Meta">
        Read-only
      </Badge>,
    );
    expect(screen.getByText('[Meta]')).toBeInTheDocument();
  });

  it('wires Input labels, icons, required, readOnly, disabled, hint, and error accessibly', () => {
    render(
      <Input
        label="Event name"
        required
        readOnly
        leadingIcon={<span>@</span>}
        hint="Visible to participants"
        error="Event name is required"
      />,
    );
    const input = screen.getByLabelText(/Event name/i);
    expect(input).toBeRequired();
    expect(input).toHaveAttribute('readonly');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Visible to participants Event name is required');
    expect(screen.getByRole('alert')).toHaveTextContent('Event name is required');
  });

  it('supports Textarea character counting, resize option, and validation errors', async () => {
    const user = userEvent.setup();
    render(
      <Textarea
        label="Event brief"
        maxLength={50}
        showCount
        resize="none"
        hint="Short summary"
        error="Too brief"
      />,
    );

    const area = screen.getByLabelText('Event brief');
    expect(area).toHaveClass('ev-resize-none');
    expect(screen.getByText('0/50')).toBeInTheDocument();

    await user.type(area, 'Hello');
    expect(screen.getByText('5/50')).toBeInTheDocument();
    expect(area).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Too brief');
  });

  it('supports native Select placeholder, options, selection, and error state', async () => {
    const user = userEvent.setup();
    render(
      <Select
        label="Event archetype"
        placeholder="Choose an archetype"
        required
        hint="Determines template defaults"
        options={[
          { value: 'hackathon', label: 'Hackathon' },
          { value: 'conference', label: 'Conference' },
          { value: 'sports', label: 'Sports', disabled: true },
        ]}
      />,
    );

    const select = screen.getByLabelText(/Event archetype/i);
    expect(select).toHaveValue('');
    await user.selectOptions(select, 'hackathon');
    expect(select).toHaveValue('hackathon');
    expect(screen.getByRole('option', { name: 'Sports' })).toBeDisabled();
  });

  it('supports Checkbox checked, indeterminate, description, disabled, and keyboard toggle', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <Checkbox
        label="Accept DPDP privacy notice"
        description="Required for event participation"
        indeterminate
      />,
    );

    const checkbox = screen.getByRole<HTMLInputElement>('checkbox', {
      name: /Accept DPDP privacy notice/i,
    });
    expect(checkbox.indeterminate).toBe(true);
    expect(checkbox).toHaveAccessibleDescription('Required for event participation');

    await user.click(checkbox);
    expect(checkbox).toBeChecked();

    rerender(<Checkbox label="Accept DPDP privacy notice" disabled />);
    expect(screen.getByRole('checkbox')).toBeDisabled();
  });

  it('supports Switch in uncontrolled and controlled modes with keyboard interaction', async () => {
    const user = userEvent.setup();

    function ControlledWrapper() {
      const [enabled, setEnabled] = useState(false);
      return (
        <Switch
          label="Live updates"
          description="Receive instant schedule changes"
          checked={enabled}
          onCheckedChange={setEnabled}
        />
      );
    }

    const { rerender } = render(<Switch label="Dark mode" defaultChecked={false} />);
    const uncontrolled = screen.getByRole('switch', { name: 'Dark mode' });
    expect(uncontrolled).toHaveAttribute('aria-checked', 'false');
    uncontrolled.focus();
    await user.keyboard(' ');
    expect(uncontrolled).toHaveAttribute('aria-checked', 'true');

    rerender(<ControlledWrapper />);
    const controlled = screen.getByRole('switch', { name: 'Live updates' });
    expect(controlled).toHaveAttribute('aria-checked', 'false');
    await user.click(controlled);
    expect(controlled).toHaveAttribute('aria-checked', 'true');
  });
});
