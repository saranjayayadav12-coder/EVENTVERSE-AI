import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { appRoutes } from '../src/app/router.js';

function renderAt(initialPath: string) {
  const router = createMemoryRouter(appRoutes, { initialEntries: [initialPath] });
  return render(<RouterProvider router={router} />);
}

describe('App shell, routing, and theme', () => {
  beforeEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset['theme'];
  });

  it('renders the foundation overview with accessible landmark navigation', () => {
    renderAt('/');

    expect(screen.getByRole('link', { name: /skip to main content/i })).toHaveAttribute(
      'href',
      '#main-content',
    );
    expect(screen.getByRole('navigation', { name: /primary navigation/i })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: /eventverse ai platform foundation/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('navigates between organiser, participant, and platform admin routes', async () => {
    const user = userEvent.setup();
    renderAt('/');

    await user.click(screen.getByRole('link', { name: /^organiser$/i }));
    expect(
      screen.getByRole('heading', { level: 1, name: /organiser workspace/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /^participant$/i }));
    expect(
      screen.getByRole('heading', { level: 1, name: /participant experience/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /^platform admin$/i }));
    expect(
      screen.getByRole('heading', { level: 1, name: /platform administration/i }),
    ).toBeInTheDocument();
  });

  it('renders a 404 route for unknown paths', () => {
    renderAt('/unknown-area');

    expect(screen.getByRole('heading', { level: 1, name: /page not found/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /return to overview/i })).toHaveAttribute('href', '/');
  });

  it('toggles light and dark theme and persists selection to localStorage', async () => {
    const user = userEvent.setup();
    renderAt('/');

    expect(document.documentElement.dataset['theme']).toBe('light');

    await user.click(screen.getByRole('button', { name: /switch to dark theme/i }));
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(window.localStorage.getItem('eventverse-theme')).toBe('dark');

    await user.click(screen.getByRole('button', { name: /switch to light theme/i }));
    expect(document.documentElement.dataset['theme']).toBe('light');
    expect(window.localStorage.getItem('eventverse-theme')).toBe('light');
  });
});
