import { createPersistentStore } from '@/lib/createPersistentStore';

/**
 * Auth. DEMO until the auth API exists (backend step 3). Each function
 * mirrors one endpoint and its responses, so the swap is one call each:
 *   POST /auth/otp/request   POST /auth/otp/verify   PATCH /auth/me
 *   POST /auth/login         POST /auth/register     POST /auth/google
 *   POST /auth/password/forgot                       POST /auth/password/reset
 * The real server sends OTPs by SMS (MSG91), hashes OTPs and passwords,
 * rate-limits every endpoint, and answers with an httpOnly session cookie.
 */

/** Demo only: the OTP that always works. */
export const DEMO_OTP = '123456';
export const OTP_RESEND_SECONDS = 30;
const MAX_OTP_ATTEMPTS = 5;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function fail(status, message) {
  const error = new Error(message);
  error.status = status;
  error.isClientError = status < 500;
  throw error;
}

const usersStore = createPersistentStore('vs:demo-users', [
  {
    id: 'u_demo',
    name: 'Ananya Sharma',
    email: 'demo@vastranchal.in',
    phone: '9876543210',
    password: 'Demo@1234',
    provider: 'password',
    createdAt: '2025-08-14T10:00:00.000Z',
  },
]);

const publicUser = ({ password: _password, ...user }) => user;
const newId = () => `u_${Math.random().toString(36).slice(2, 10)}`;
const now = () => new Date().toISOString();
const otpAttempts = new Map();

/** POST /auth/otp/request { phone } -> { data: { resendIn } } */
export async function requestOtp(phone) {
  await wait(700);
  otpAttempts.set(phone, 0);
  return { data: { phone, resendIn: OTP_RESEND_SECONDS } };
}

/**
 * POST /auth/otp/verify { phone, code } -> { data: { user, isNewUser } }
 * A first-time number creates the account; the shopper then adds a name.
 */
export async function verifyOtp(phone, code) {
  await wait(800);
  const attempts = (otpAttempts.get(phone) ?? 0) + 1;
  otpAttempts.set(phone, attempts);
  if (attempts > MAX_OTP_ATTEMPTS) {
    fail(429, 'Too many attempts. Please request a new OTP.');
  }
  if (code !== DEMO_OTP) {
    const left = MAX_OTP_ATTEMPTS - attempts;
    fail(
      422,
      left > 0
        ? `Incorrect OTP. ${left} attempt${left === 1 ? '' : 's'} left.`
        : 'Incorrect OTP. Please request a new one.',
    );
  }
  otpAttempts.delete(phone);
  const existing = usersStore.get().find((user) => user.phone === phone);
  if (existing) return { data: { user: publicUser(existing), isNewUser: false } };

  const user = { id: newId(), name: '', email: '', phone, provider: 'phone', createdAt: now() };
  usersStore.set((users) => [...users, user]);
  return { data: { user, isNewUser: true } };
}

/** PATCH /auth/me { name, email, gender, birthday } -> { data: user } */
export async function updateProfile(id, { name, email, gender, birthday }) {
  await wait(600);
  const users = usersStore.get();
  if (email && users.some((user) => user.id !== id && user.email === email)) {
    fail(409, 'This email is already linked to another account.');
  }
  let updated;
  usersStore.set(
    users.map((user) =>
      user.id === id ? (updated = { ...user, name, email, gender, birthday }) : user,
    ),
  );
  return { data: publicUser(updated) };
}

/** POST /auth/login { email, password } -> { data: user } */
export async function loginWithPassword({ email, password }) {
  await wait(800);
  const user = usersStore.get().find((u) => u.email === email);
  // Same message either way, so the form can't be used to discover accounts.
  if (!user || user.password !== password) fail(401, 'Incorrect email or password.');
  return { data: publicUser(user) };
}

/** POST /auth/register { name, email, phone, password } -> { data: user } */
export async function register({ name, email, phone, password }) {
  await wait(900);
  const users = usersStore.get();
  if (users.some((user) => user.email === email)) {
    fail(409, 'An account with this email already exists. Try logging in.');
  }
  if (users.some((user) => user.phone === phone)) {
    fail(409, 'This mobile number is already registered. Log in with OTP instead.');
  }
  const user = {
    id: newId(),
    name,
    email,
    phone,
    password,
    provider: 'password',
    createdAt: now(),
  };
  usersStore.set([...users, user]);
  return { data: publicUser(user) };
}

/**
 * POST /auth/google { credential } -> { data: user }
 * Real flow: Google Identity Services returns a signed ID token which the
 * server verifies with Google before trusting the email.
 */
export async function loginWithGoogle() {
  await wait(900);
  const email = 'priya.verma@gmail.com';
  const users = usersStore.get();
  const existing = users.find((user) => user.email === email);
  if (existing) return { data: publicUser(existing) };
  const user = {
    id: newId(),
    name: 'Priya Verma',
    email,
    phone: '',
    provider: 'google',
    createdAt: now(),
  };
  usersStore.set([...users, user]);
  return { data: user };
}

/**
 * POST /auth/password/forgot { email } -> 202
 * Always succeeds, whether or not the email has an account.
 */
export async function requestPasswordReset() {
  await wait(800);
  return { data: { sent: true } };
}

/** POST /auth/password/reset { token, password } -> { data: { reset: true } } */
export async function resetPassword({ token }) {
  await wait(800);
  if (!token) fail(400, 'This reset link is invalid or has expired. Please request a new one.');
  return { data: { reset: true } };
}

/** Whether the account has a password (phone and Google sign-ups don't). */
export const hasPassword = (id) => Boolean(usersStore.get().find((u) => u.id === id)?.password);

/**
 * POST /auth/password { current?, password } -> { data: { updated: true } }
 * Sets a first password, or changes it (then the current one is required).
 */
export async function changePassword(id, { current, password }) {
  await wait(800);
  const user = usersStore.get().find((u) => u.id === id);
  if (!user) fail(401, 'Please log in again.');
  if (user.password && user.password !== current) fail(422, 'Your current password is incorrect.');
  usersStore.set((users) => users.map((u) => (u.id === id ? { ...u, password } : u)));
  return { data: { updated: true } };
}

/** POST /auth/phone/request { phone } -> OTP to the NEW number */
export async function requestPhoneChange(id, phone) {
  await wait(700);
  if (usersStore.get().some((u) => u.id !== id && u.phone === phone)) {
    fail(409, 'This number is already linked to another account.');
  }
  return { data: { phone, resendIn: OTP_RESEND_SECONDS } };
}

/** POST /auth/phone/verify { phone, code } -> { data: user } */
export async function confirmPhoneChange(id, phone, code) {
  await wait(800);
  if (code !== DEMO_OTP) fail(422, 'Incorrect OTP. Please check the code and try again.');
  let updated;
  usersStore.set((users) => users.map((u) => (u.id === id ? (updated = { ...u, phone }) : u)));
  return { data: publicUser(updated) };
}
