import { useSyncExternalStore } from 'react';

const SEEN_KEY = 'vs:intro-seen';

/** Show the opening once per visit, never to people who asked for less motion. */
export function shouldPlayIntro() {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return !sessionStorage.getItem(SEEN_KEY);
  } catch {
    return false;
  }
}

export function markIntroSeen() {
  try {
    sessionStorage.setItem(SEEN_KEY, '1');
  } catch {
    // Private mode: the intro may simply play again next time.
  }
}

/**
 * "Has the curtain opened?" kept outside React state, so opening it wakes
 * only the hero, not a re-render of the whole home page at that moment.
 */
export function createIntroGate(isOpen) {
  let open = isOpen;
  const listeners = new Set();
  return {
    isOpen: () => open,
    open: () => {
      if (open) return;
      open = true;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

const ALWAYS_OPEN = { isOpen: () => true, subscribe: () => () => {} };

/** True once the gate has opened (always true without a gate). */
export function useIntroOpen(gate = ALWAYS_OPEN) {
  return useSyncExternalStore(gate.subscribe, gate.isOpen);
}
