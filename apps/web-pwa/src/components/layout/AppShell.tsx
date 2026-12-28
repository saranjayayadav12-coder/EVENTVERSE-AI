import { Link, NavLink, Outlet } from 'react-router-dom';
import { getFrontendEnv } from '../../config/env.js';
import { useTheme } from '../../hooks/use-theme.js';
import { Button } from '../ui/Button.js';

export function AppShell() {
  const { appName } = getFrontendEnv();
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      <a className="ev-skip-link" href="#main-content">
        Skip to main content
      </a>
      <header className="ev-header">
        <div className="ev-header-inner">
          <Link className="ev-brand" to="/">
            <img src="/icon.svg" alt="" width={28} height={28} />
            <span>{appName}</span>
          </Link>
          <nav className="ev-nav" aria-label="Primary navigation">
            <NavLink to="/" end>
              Overview
            </NavLink>
            <NavLink to="/organiser">Organiser</NavLink>
            <NavLink to="/participant">Participant</NavLink>
            <NavLink to="/admin">Platform Admin</NavLink>
            <Button
              variant="ghost"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            >
              {theme === 'light' ? 'Dark' : 'Light'}
            </Button>
          </nav>
        </div>
      </header>
      <main id="main-content" className="ev-main" tabIndex={-1}>
        <Outlet />
      </main>
    </>
  );
}
