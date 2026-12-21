// Where <ScrollRestoration> keeps each page's scroll position.
const POSITIONS = 'react-router-scroll-positions';

/**
 * Refreshing the home page opens it at its first screen, not half way through
 * one of its scroll scenes. Call it before the app renders. Other pages keep
 * their place on refresh, and so does the home page when coming back to it.
 */
export function homeFromTop() {
  const [visit] = performance.getEntriesByType('navigation');
  if (visit?.type !== 'reload' || window.location.pathname !== '/') return;
  // The browser would otherwise scroll by itself before the router takes over.
  window.history.scrollRestoration = 'manual';
  try {
    const positions = JSON.parse(sessionStorage.getItem(POSITIONS) ?? '{}');
    delete positions[window.history.state?.key ?? 'default'];
    sessionStorage.setItem(POSITIONS, JSON.stringify(positions));
  } catch {
    // Storage blocked: then no position was kept either.
  }
}
