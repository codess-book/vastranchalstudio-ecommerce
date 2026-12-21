import { z } from '@/lib/zod';
import { emailField, nameField, phoneField } from '@/features/auth/schemas';
import { apiClient } from '@/services/api/apiClient';

/** What a message is about (the server keeps the code; words in common:contact.topics). */
export const CONTACT_TOPICS = ['order', 'returns', 'payment', 'size', 'product', 'other'];

export const contactSchema = z.object({
  name: nameField,
  phone: phoneField,
  email: z.union([z.literal(''), emailField]),
  orderNumber: z.string().trim().max(20, 'account:form.tooLong'),
  topic: z.enum(CONTACT_TOPICS, { error: 'common:contact.errors.topic' }),
  message: z
    .string()
    .trim()
    .min(10, 'common:contact.errors.short')
    .max(1000, 'common:contact.errors.long'),
  // Hidden from people; bots fill it in, and the server then drops the message.
  website: z.string().max(200).optional(),
});

/**
 * POST /store/messages → { ticket }. The server saves it for the team's
 * inbox in the admin, emails the store (Reply goes to the shopper) and
 * sends the shopper a copy with the reference.
 */
export const sendContactMessage = (values) =>
  apiClient.post('/store/messages', values).then((r) => r.data);
