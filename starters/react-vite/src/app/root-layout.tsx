import { BookOpen, Code2, ShieldCheck } from 'lucide-react';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v8';
import { Outlet } from 'react-router';

export function RootLayout() {
  return (
    <NuqsAdapter>
      <div className="app-shell">
        <header className="topbar">
          <a className="brand" href="/" aria-label="Codexveer starter home">
            <span className="brand-mark">C</span>
            <span>
              <strong>Codexveer Engineering</strong>
              <small>React + Vite starter</small>
            </span>
          </a>
          <nav className="topbar-links" aria-label="Starter information">
            <a href="#architecture"><Code2 size={16} /> Architecture</a>
            <a href="#quality"><ShieldCheck size={16} /> Quality</a>
            <a href="https://github.com/codexveer-tech/codexveer-engineering-standard" target="_blank" rel="noreferrer">
              <BookOpen size={16} /> Standard
            </a>
          </nav>
        </header>
        <main className="page-frame">
          <Outlet />
          <footer className="site-footer">
            Demo data is stored in memory for this starter. Connect an approved API before production use.
          </footer>
        </main>
      </div>
    </NuqsAdapter>
  );
}
