import { createBrowserRouter } from 'react-router';
import { RootLayout } from './root-layout';
import { TasksPage } from '../features/tasks/pages/tasks-page';

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [{ path: '/', element: <TasksPage /> }],
  },
]);
