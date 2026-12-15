import { createBrowserRouter, Navigate } from 'react-router';
import { RequireAuth } from '@/app/router/RequireAuth';
import { AuthLayout } from '@/layouts/AuthLayout';
import { CheckoutLayout } from '@/layouts/CheckoutLayout';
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
    // Login and sign-up: split screen with the brand photo, no store chrome.
    element: <AuthLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        path: 'login',
        lazy: async () => ({ Component: (await import('@/pages/auth/LoginPage')).default }),
      },
      {
        path: 'register',
        lazy: async () => ({ Component: (await import('@/pages/auth/RegisterPage')).default }),
      },
      {
        path: 'forgot-password',
        lazy: async () => ({
          Component: (await import('@/pages/auth/ForgotPasswordPage')).default,
        }),
      },
      {
        path: 'reset-password',
        lazy: async () => ({
          Component: (await import('@/pages/auth/ResetPasswordPage')).default,
        }),
      },
      {
        path: 'verify-email',
        lazy: async () => ({
          Component: (await import('@/pages/auth/VerifyEmailPage')).default,
        }),
      },
    ],
  },
  {
    // Printable invoice: a bare page with no store header or footer.
    path: '/account/orders/:orderId/invoice',
    element: <RequireAuth />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        index: true,
        lazy: async () => ({
          Component: (await import('@/pages/account/InvoicePage')).default,
        }),
      },
    ],
  },
  {
    // Checkout has its own distraction-free shell (no nav, no footer links).
    path: '/checkout',
    element: (
      <RequireAuth>
        <CheckoutLayout />
      </RequireAuth>
    ),
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <Navigate to="address" replace /> },
      {
        path: 'address',
        lazy: async () => ({
          Component: (await import('@/pages/checkout/AddressPage')).default,
        }),
      },
      {
        path: 'payment',
        lazy: async () => ({
          Component: (await import('@/pages/checkout/PaymentPage')).default,
        }),
      },
    ],
  },
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('@/pages/home/HomePage')).default }),
      },
      {
        path: 'collections/:slug',
        lazy: async () => ({
          Component: (await import('@/pages/shop/CollectionPage')).default,
        }),
      },
      {
        path: 'products/:slug',
        lazy: async () => ({
          Component: (await import('@/pages/shop/ProductPage')).default,
        }),
      },
      {
        path: 'cart',
        lazy: async () => ({ Component: (await import('@/pages/shop/CartPage')).default }),
      },
      {
        path: 'track',
        lazy: async () => ({ Component: (await import('@/pages/shop/TrackOrderPage')).default }),
      },
      {
        path: 'search',
        lazy: async () => ({ Component: (await import('@/pages/shop/SearchPage')).default }),
      },
      {
        path: 'pages/:slug',
        lazy: async () => ({ Component: (await import('@/pages/info/InfoPage')).default }),
      },
      {
        path: 'wishlist',
        lazy: async () => ({ Component: (await import('@/pages/shop/WishlistPage')).default }),
      },
      {
        // Signed-in pages.
        element: <RequireAuth />,
        children: [
          {
            path: 'account',
            lazy: async () => ({
              Component: (await import('@/layouts/AccountLayout')).AccountLayout,
            }),
            children: [
              {
                index: true,
                lazy: async () => ({
                  Component: (await import('@/pages/account/AccountPage')).default,
                }),
              },
              {
                path: 'orders',
                lazy: async () => ({
                  Component: (await import('@/pages/account/OrdersPage')).default,
                }),
              },
              {
                path: 'orders/:orderId',
                lazy: async () => ({
                  Component: (await import('@/pages/account/OrderDetailPage')).default,
                }),
              },
              {
                path: 'addresses',
                lazy: async () => ({
                  Component: (await import('@/pages/account/AddressesPage')).default,
                }),
              },
              {
                path: 'profile',
                lazy: async () => ({
                  Component: (await import('@/pages/account/ProfilePage')).default,
                }),
              },
              {
                path: 'orders/:orderId/return',
                lazy: async () => ({
                  Component: (await import('@/pages/account/ReturnRequestPage')).default,
                }),
              },
            ],
          },
          {
            path: 'order/:orderId',
            lazy: async () => ({
              Component: (await import('@/pages/checkout/OrderConfirmedPage')).default,
            }),
          },
        ],
      },
      ...devRoutes,
      {
        path: '*',
        lazy: async () => ({ Component: (await import('@/pages/NotFoundPage')).default }),
      },
    ],
  },
]);
