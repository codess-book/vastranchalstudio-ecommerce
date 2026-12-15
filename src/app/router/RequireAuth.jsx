import { Navigate, Outlet, useLocation } from 'react-router';
import { Spinner } from '@/components/ui/Spinner';
import { justLoggedOut, useAuth } from '@/features/auth/session';

/**
 * Guards a route: signed-out shoppers go to /login and come back after
 * (or home, if they just logged out here). Waits for the first "who is
 * signed in?" answer, so a signed-in shopper is never bounced to login.
 * Client-side only for UX; the API checks the session on every call.
 */
export function RequireAuth({ children }) {
  const { isLoggedIn, isLoading } = useAuth();
  const { pathname, search } = useLocation();
  if (isLoading) {
    return (
      <div className="grid min-h-[50vh] place-items-center">
        <Spinner className="size-6" />
      </div>
    );
  }
  if (!isLoggedIn) {
    return justLoggedOut() ? (
      <Navigate to="/" replace />
    ) : (
      <Navigate to="/login" replace state={{ from: pathname + search }} />
    );
  }
  return children ?? <Outlet />;
}
