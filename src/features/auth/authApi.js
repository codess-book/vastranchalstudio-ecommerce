import { apiClient } from '@/services/api/apiClient';

/**
 * Shopper accounts: /api/v1/account on the backend. The server keeps the
 * session in an httpOnly cookie; these calls only send and read data.
 * Errors come back as ApiError with a code (see locales/<lang>/errors.json).
 * Each sign-in call resolves to the shopper: { id, name, email, phone,
 * gender, birthday, hasPassword, hasGoogle, createdAt }.
 */
const user = (response) => response.data.user;

/** GET /account/me: the signed-in shopper, or null. */
export const fetchMe = () => apiClient.get('/account/me').then(user);

/** POST /account/login { email, password } */
export const loginWithPassword = (values) => apiClient.post('/account/login', values).then(user);

/** POST /account/register { name, email, password, phone? } */
export const register = (values) => apiClient.post('/account/register', values).then(user);

/** POST /account/google { credential }: the ID token from Google's button. */
export const loginWithGoogle = (credential) =>
  apiClient.post('/account/google', { credential }).then(user);

/** POST /account/logout: ends this device's session. */
export const logout = () => apiClient.post('/account/logout');

/** POST /account/password/forgot { email }: always succeeds (never says who has an account). */
export const requestPasswordReset = ({ email }) =>
  apiClient.post('/account/password/forgot', { email });

/** POST /account/password/reset { token, password }: also signs in on this device. */
export const resetPassword = (values) =>
  apiClient.post('/account/password/reset', values).then(user);

/** PATCH /account/me { name?, phone?, gender?, birthday? } */
export const updateProfile = (values) => apiClient.patch('/account/me', values).then(user);

/** POST /account/me/password { current?, password }: signs out other devices. */
export const changePassword = (values) => apiClient.post('/account/me/password', values).then(user);

/** POST /account/email/verify { token }: the link from the "confirm your email" email. */
export const verifyEmail = (token) =>
  apiClient.post('/account/email/verify', { token }).then((r) => r.data);

/** POST /account/me/email/verify/code { code }: the 6-digit code from that email. */
export const verifyEmailCode = (code) =>
  apiClient.post('/account/me/email/verify/code', { code }).then(user);

/** POST /account/me/email/verify: emails a new code and link (once a minute). */
export const resendVerification = () =>
  apiClient.post('/account/me/email/verify').then((r) => r.data);
