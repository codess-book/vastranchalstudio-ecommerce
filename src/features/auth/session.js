import { useCallback, useSyncExternalStore } from 'react';
import { queryClient } from '@/lib/queryClient';
import { fetchMe, logout as logoutRequest } from './authApi';

/**
 * Who is signed in. The real session is an httpOnly cookie only the API can
 * read; this keeps the answer of GET /account/me in memory (never in
 * localStorage, so no personal details stay on a shared phone).
 *
 *   status: 'loading' until the first answer, then 'ready'.
 */
let state = { status: 'loading', user: null };
const listeners = new Set();

const setState = (next) => {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
};
const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const getState = () => state;

/** Everything that belongs to one shopper (addresses, wishlist, orders). */
const forgetAccountData = () => {
  queryClient.removeQueries({ queryKey: ['account'] });
  queryClient.removeQueries({ queryKey: ['orders'] });
};

export const setSessionUser = (user) => {
  if (state.user?.id !== user?.id) forgetAccountData();
  setState({ status: 'ready', user });
};

let checkedAt = 0;
/** Asks the API who is signed in. A network error keeps what we knew. */
export async function refreshSession() {
  checkedAt = Date.now();
  try {
    setSessionUser(await fetchMe());
  } catch {
    if (state.status === 'loading') setState({ status: 'ready' });
  }
}

// Leftovers of the demo build, which kept accounts in the browser.
for (const key of ['vs:session', 'vs:demo-users', 'vs:addresses']) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Storage blocked: nothing to clean.
  }
}

refreshSession();

// Signed out by the server (another device, password change, expiry).
window.addEventListener('auth:session-expired', () => setSessionUser(null));
// Coming back to the tab after a while: check again (signed out elsewhere?).
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && Date.now() - checkedAt > 5 * 60_000) {
    refreshSession();
  }
});

// When the shopper logs out on a members-only page, the guard sends them
// home instead of to the login form.
let loggedOutAt = 0;
export const justLoggedOut = () => Date.now() - loggedOutAt < 3000;

export function useAuth() {
  const { status, user } = useSyncExternalStore(subscribe, getState);
  // Throws if the server could not be reached: on a shared phone the shopper
  // must know they are still signed in, so the caller shows the error.
  const logout = useCallback(async () => {
    await logoutRequest();
    loggedOutAt = Date.now();
    setSessionUser(null);
  }, []);
  return { user, isLoggedIn: Boolean(user), isLoading: status === 'loading', logout };
}

/** Only allow redirects back to our own pages (never `//evil.com`). */
export function safeRedirect(from, fallback = '/') {
  return typeof from === 'string' && from.startsWith('/') && !from.startsWith('//')
    ? from
    : fallback;
}
