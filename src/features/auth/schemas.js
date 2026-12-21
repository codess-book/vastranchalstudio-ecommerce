import { z } from '@/lib/zod';

/**
 * Field rules shared by the account forms. The API checks the same rules
 * again; these only give the shopper instant feedback. Messages are text
 * keys: show them with errorText() (src/i18n), in the shopper's language.
 */
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;

export const phoneField = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, 'account:form.phone');

export const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, 'account:form.tooLong')
  .pipe(z.email('account:form.email'));

export const nameField = z
  .string()
  .trim()
  .min(2, 'account:form.name')
  .max(60, 'account:form.tooLong');

/**
 * Long rather than complicated (the server's rule too): no "one number, one
 * symbol" demands, so an easy-to-remember phrase works.
 */
export const passwordField = z
  .string()
  .min(PASSWORD_MIN, 'account:form.passwordShort')
  .max(PASSWORD_MAX, 'account:form.passwordLong');

/** The password can't be the email itself. */
const notEmail = (values) =>
  !values.email || values.password.trim().toLowerCase() !== values.email.trim().toLowerCase();

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'account:form.passwordEnter').max(PASSWORD_MAX),
});

export const registerSchema = z
  .object({
    name: nameField,
    email: emailField,
    phone: z.union([z.literal(''), phoneField]),
    password: passwordField,
    terms: z.literal(true, { error: 'account:form.terms' }),
  })
  .refine(notEmail, { message: 'account:form.passwordIsEmail', path: ['password'] });

export const forgotSchema = z.object({ email: emailField });

const matching = (values) => values.password === values.confirm;
const mismatch = { message: 'account:form.mismatch', path: ['confirm'] };

export const resetSchema = z
  .object({ password: passwordField, confirm: z.string() })
  .refine(matching, mismatch);

/** 0–4 score for the strength meter (guidance only; the rules above decide). */
export function passwordStrength(password = '') {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (password.length >= 16 || (/[a-z]/.test(password) && /[A-Z]/.test(password))) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9\s]/.test(password)) score += 1;
  return Math.max(1, score);
}

/**
 * Normalise what's typed or pasted into a mobile field: digits only, and a
 * pasted "+91 98765 43210" or "098765 43210" keeps the last 10 digits.
 */
export const cleanPhone = (raw) => {
  const digits = raw.replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
};

export const GENDERS = ['female', 'male', 'other'];

/** YYYY-MM-DD in the past (the date input gives that format). */
const birthday = z
  .string()
  .refine(
    (value) => !value || (/^\d{4}-\d{2}-\d{2}$/.test(value) && new Date(value) < new Date()),
    'account:form.birthday',
  );

export const accountSchema = z.object({
  name: nameField,
  phone: z.union([z.literal(''), phoneField]),
  gender: z.enum(['', ...GENDERS]),
  birthday,
});

export const changePasswordSchema = z
  .object({ current: z.string().max(PASSWORD_MAX), password: passwordField, confirm: z.string() })
  .refine(matching, mismatch);
