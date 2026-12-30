import { createBrowserRouter } from 'react-router';
import { RootLayout } from './root-layout';
import { TasksPage } from '../features/tasks';

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [{ path: '/', element: <TasksPage /> }],
  },
]);
