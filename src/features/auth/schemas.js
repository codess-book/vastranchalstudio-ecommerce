import { z } from 'zod';

/**
 * Field rules shared by the auth forms. The API validates the same rules
 * again; these only give the shopper instant feedback.
 */
export const phoneField = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number.');

export const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('Enter a valid email address.'));

export const nameField = z
  .string()
  .trim()
  .min(2, 'Please enter your full name.')
  .max(60, 'Name is too long.');

export const passwordField = z
  .string()
  .min(8, 'Use at least 8 characters.')
  .max(72, 'Use at most 72 characters.')
  .regex(/[A-Za-z]/, 'Include at least one letter.')
  .regex(/\d/, 'Include at least one number.');

export const phoneSchema = z.object({ phone: phoneField });

export const profileSchema = z.object({
  name: nameField,
  email: z.union([z.literal(''), emailField]),
});

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Enter your password.'),
});

export const registerSchema = z.object({
  name: nameField,
  email: emailField,
  phone: phoneField,
  password: passwordField,
  terms: z.literal(true, { error: 'Please accept the terms to continue.' }),
});

export const forgotSchema = z.object({ email: emailField });

export const resetSchema = z
  .object({ password: passwordField, confirm: z.string() })
  .refine((values) => values.password === values.confirm, {
    message: "Passwords don't match.",
    path: ['confirm'],
  });

/** 0–4 score for the strength meter (guidance only; the rules above decide). */
export function passwordStrength(password = '') {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;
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

export const GENDERS = [
  { value: 'female', label: 'Woman' },
  { value: 'male', label: 'Man' },
  { value: 'other', label: 'Prefer not to say' },
];

export const accountSchema = z.object({
  name: nameField,
  email: z.union([z.literal(''), emailField]),
  gender: z.enum(['', ...GENDERS.map((g) => g.value)]),
  birthday: z
    .string()
    .refine((value) => !value || new Date(value) < new Date(), 'Pick a date in the past.'),
});

export const changePasswordSchema = z
  .object({ current: z.string(), password: passwordField, confirm: z.string() })
  .refine((values) => values.password === values.confirm, {
    message: "Passwords don't match.",
    path: ['confirm'],
  });
