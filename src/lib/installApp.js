import { useSyncExternalStore } from 'react';

/**
 * Putting the shop on the phone's home screen (a PWA; see site.webmanifest).
 *
 * Android and desktop Chrome, Edge, Samsung: the browser hands over an install
 * offer; keeping it lets our own button open that prompt. It may come before
 * the app has rendered, so main.jsx imports this file first.
 * iPhone: Apple gives sites no such prompt, so the button shows the steps.
 */
let offer = null;
let installed =
  window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
const listeners = new Set();
const tell = () => listeners.forEach((listener) => listener());

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault(); // ours instead of the browser's own bar
  offer = event;
  tell();
});
window.addEventListener('appinstalled', () => {
  installed = true;
  offer = null;
  tell();
});

const agent = window.navigator.userAgent;
// iPads call themselves Macs, but no Mac has a touch screen.
const apple =
  /iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1);
// Instagram's and Facebook's own browsers can't add anything to the home screen.
const insideAnotherApp = /Instagram|FBAN|FBAV|Line\//.test(agent);

/** 'prompt': one tap installs; 'steps': show how (iPhone); null: installed or not possible. */
function howTo() {
  if (installed || insideAnotherApp) return null;
  if (offer) return 'prompt';
  return apple ? 'steps' : null;
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useInstall = () => useSyncExternalStore(subscribe, howTo);

/** Opens the browser's install prompt. An offer works once; the browser may make a new one later. */
export async function install() {
  const current = offer;
  if (!current) return;
  offer = null;
  tell();
  await current.prompt();
}
