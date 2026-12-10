import { Navigate, Outlet, useLocation } from 'react-router';
import { justLoggedOut, useAuth } from '@/features/auth/session';

/**
 * Guards a route: logged-out shoppers go to /login and come back after
 * (or home, if they just logged out here). Client-side only for UX; the
 * API still checks the session on every call.
 */
export function RequireAuth({ children }) {
  const { isLoggedIn } = useAuth();
  const { pathname, search } = useLocation();
  if (!isLoggedIn) {
    return justLoggedOut() ? (
      <Navigate to="/" replace />
    ) : (
      <Navigate to="/login" replace state={{ from: pathname + search }} />
    );
  }
  return children ?? <Outlet />;
}
