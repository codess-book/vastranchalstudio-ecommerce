import { createBrowserRouter } from 'react-router';
import { RootLayout } from '@/layouts/RootLayout';
import { RouteErrorPage } from '@/pages/RouteErrorPage';

// Development-only pages. import.meta.env.DEV is a build-time constant, so
// production builds drop these routes and their code entirely.
const devRoutes = import.meta.env.DEV
  ? [
      {
        path: 'design-system',
        lazy: async () => ({
          Component: (await import('@/pages/dev/DesignSystemPage')).default,
        }),
      },
    ]
  : [];

/**
 * Pages are lazy-loaded so each route ships as its own chunk.
 */
export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('@/pages/home/HomePage')).default }),
      },
      ...devRoutes,
      {
        path: '*',
        lazy: async () => ({ Component: (await import('@/pages/NotFoundPage')).default }),
      },
    ],
  },
]);
