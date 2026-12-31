import { NavLink, Outlet } from 'react-router';
import { FeatureErrorBoundary } from '../shared/ui/feature-error-boundary';

const links = [
  { to: '/', label: 'Architecture' },
  { to: '/react', label: 'React patterns' },
  { to: '/errors', label: 'Error recovery' },
  { to: '/tabs', label: 'Cross-tab' },
  { to: '/memory', label: 'Memory' },
  { to: '/offline', label: 'Offline data' },
  { to: '/reports', label: 'Lazy reports' },
];

export function Shell() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/">
          <span className="brand-mark">C</span>
          <span><strong>Codexveer Workbench</strong><small>React + Vite engineering labs</small></span>
        </a>
        <nav className="topbar-links" aria-label="Laboratory navigation">
          {links.map((link) => <NavLink key={link.to} to={link.to} end={link.to === '/'}>{link.label}</NavLink>)}
        </nav>
      </header>
      <main className="page-frame">
        <FeatureErrorBoundary fallback={(error, reset) => (
          <section className="notice notice-error" role="alert">
            <h2>This section failed safely</h2>
            <p>{error.message}</p>
            <button className="button" type="button" onClick={reset}>Try this section again</button>
          </section>
        )}>
          <Outlet />
        </FeatureErrorBoundary>
      </main>
    </div>
  );
}
