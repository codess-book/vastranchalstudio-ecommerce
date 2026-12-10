import { z } from 'zod';
import { emailField, nameField, phoneField } from '@/features/auth/schemas';

export const CONTACT_TOPICS = [
  'Order status',
  'Returns & exchange',
  'Payment or refund',
  'Size help',
  'Product question',
  'Something else',
];

export const contactSchema = z.object({
  name: nameField,
  phone: phoneField,
  email: z.union([z.literal(''), emailField]),
  orderId: z.string().trim().max(20),
  topic: z.enum(CONTACT_TOPICS, { error: 'Choose a topic.' }),
  message: z
    .string()
    .trim()
    .min(10, 'Tell us a little more (at least 10 characters).')
    .max(1000, 'Please keep it under 1000 characters.'),
});

/**
 * POST /support/messages -> { data: { ticket } }
 * DEMO: the real API saves it for the admin panel and emails the team.
 */
export async function sendContactMessage() {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return { data: { ticket: `T${Math.floor(10000 + Math.random() * 90000)}` } };
}
