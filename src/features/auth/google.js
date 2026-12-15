/**
 * Google Identity Services ("Continue with Google"). Loads Google's script
 * once and sets it up once per page; whichever button is on screen decides
 * what a sign-in does (setGoogleHandler). Off until VITE_GOOGLE_CLIENT_ID is set.
 */
const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
export const GOOGLE_ENABLED = Boolean(CLIENT_ID);

const SCRIPT_URL = 'https://accounts.google.com/gsi/client';

let handler = () => {};
export const setGoogleHandler = (fn) => {
  handler = fn;
};

let ready;
/** Resolves to google.accounts.id, set up with our client ID. */
export function loadGoogle() {
  ready ??= new Promise((resolve, reject) => {
    const setUp = () => {
      const { id } = window.google.accounts;
      id.initialize({
        client_id: CLIENT_ID,
        callback: (response) => handler(response),
        ux_mode: 'popup',
        context: 'signin',
        itp_support: true,
      });
      resolve(id);
    };
    if (window.google?.accounts?.id) return setUp();
    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = setUp;
    script.onerror = () => {
      ready = undefined; // try again next time
      script.remove();
      reject(new Error('Google sign-in could not load'));
    };
    document.head.appendChild(script);
  });
  return ready;
}
