import { createBrowserRouter } from 'react-router';
import { Shell } from './shell';
import { ProjectsPage } from '../features/projects/pages/projects-page';

export const router = createBrowserRouter([{
  path: '/',
  Component: Shell,
  children: [
    { index: true, Component: ProjectsPage },
    { path: 'react', lazy: async () => ({ Component: (await import('../features/react-patterns/pages/react-patterns-page')).ReactPatternsPage }) },
    { path: 'errors', lazy: async () => ({ Component: (await import('../features/errors/pages/error-lab-page')).ErrorLabPage }) },
    { path: 'tabs', lazy: async () => ({ Component: (await import('../features/cross-tab/pages/cross-tab-page')).CrossTabPage }) },
    { path: 'memory', lazy: async () => ({ Component: (await import('../features/memory/pages/memory-lab-page')).MemoryLabPage }) },
    { path: 'offline', lazy: async () => ({ Component: (await import('../features/offline/pages/offline-page')).OfflinePage }) },
    { path: 'reports', lazy: async () => ({ Component: (await import('../features/bundle/pages/reports-page')).ReportsPage }) },
  ],
}]);
