import axios from 'axios';
import { env } from '@/config/env';
import { toApiError } from './apiError';

/**
 * The shopper's session is an httpOnly cookie set by the API (vs_session):
 * the browser sends it by itself (`withCredentials`), and no script on the
 * page can read it, so nothing about sign-in is kept in localStorage.
 */
const api = axios.create({
  baseURL: env.apiBaseUrl,
  withCredentials: true,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const apiError = toApiError(error);
    // Signed out on the server (expired, signed out on another device, or
    // the password changed): tell the session to forget the shopper.
    if (apiError.status === 401 && apiError.code === 'SIGN_IN_REQUIRED') {
      window.dispatchEvent(new CustomEvent('auth:session-expired'));
    }
    return Promise.reject(apiError);
  },
);

export default api;
