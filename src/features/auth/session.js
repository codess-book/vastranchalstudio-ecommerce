import { useCallback } from 'react';
import { createPersistentStore } from '@/lib/createPersistentStore';

/**
 * Who is logged in. DEMO: kept in localStorage. In production the session
 * lives in an httpOnly cookie the browser script can't read; this store
 * will only cache the profile returned by GET /auth/me.
 */
const sessionStore = createPersistentStore('vs:session', null);

export const setSessionUser = (user) => sessionStore.set(user);

// When the shopper logs out on a members-only page, the guard sends them
// home instead of to the login form.
let loggedOutAt = 0;
export const justLoggedOut = () => Date.now() - loggedOutAt < 3000;

export function useAuth() {
  const user = sessionStore.useValue();
  // POST /auth/logout clears the cookie on the server.
  const logout = useCallback(() => {
    loggedOutAt = Date.now();
    sessionStore.set(null);
  }, []);
  return { user, isLoggedIn: Boolean(user), logout };
}

/** Only allow redirects back to our own pages (never `//evil.com`). */
export function safeRedirect(from, fallback = '/') {
  return typeof from === 'string' && from.startsWith('/') && !from.startsWith('//')
    ? from
    : fallback;
}
