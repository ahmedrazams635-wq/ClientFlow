import { z } from 'zod';
import { ACTIVITY_TYPES, LEAD_PRIORITIES, LEAD_STATUSES } from '@/api/types';

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});
export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters').max(120),
    email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(72, 'Password must be at most 72 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });
export type RegisterFormValues = z.infer<typeof registerSchema>;

export const profileSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters').max(120),
});
export type ProfileFormValues = z.infer<typeof profileSchema>;

const optionalString = z
  .string()
  .max(255)
  .optional()
  .or(z.literal(''))
  .transform((v) => (v ? v : undefined));

export const leadSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  email: z
    .string()
    .email('Enter a valid email address')
    .max(255)
    .optional()
    .or(z.literal(''))
    .transform((v) => (v ? v : undefined)),
  phone: optionalString,
  company: optionalString,
  source: optionalString,
  status: z.enum(LEAD_STATUSES as [string, ...string[]]),
  priority: z.enum(LEAD_PRIORITIES as [string, ...string[]]),
  estimatedValue: z
    .union([z.coerce.number().min(0, 'Must be zero or more'), z.literal('')])
    .optional()
    .transform((v) => (v === '' || v === undefined ? undefined : v)),
  notes: z
    .string()
    .max(2000)
    .optional()
    .or(z.literal(''))
    .transform((v) => (v ? v : undefined)),
});
export type LeadFormValues = z.infer<typeof leadSchema>;

export const contactSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(120),
  lastName: z.string().min(1, 'Last name is required').max(120),
  email: z
    .string()
    .email('Enter a valid email address')
    .max(255)
    .optional()
    .or(z.literal(''))
    .transform((v) => (v ? v : undefined)),
  phone: optionalString,
  jobTitle: optionalString,
  company: optionalString,
  leadId: z
    .union([z.coerce.number(), z.literal('')])
    .optional()
    .transform((v) => (v === '' || v === undefined ? undefined : v)),
  notes: z
    .string()
    .max(2000)
    .optional()
    .or(z.literal(''))
    .transform((v) => (v ? v : undefined)),
});
export type ContactFormValues = z.infer<typeof contactSchema>;

export const activitySchema = z.object({
  type: z.enum(ACTIVITY_TYPES as [string, ...string[]]),
  subject: z.string().min(1, 'Subject is required').max(255),
  description: z
    .string()
    .max(2000)
    .optional()
    .or(z.literal(''))
    .transform((v) => (v ? v : undefined)),
  activityDate: z.string().min(1, 'Date is required'),
  followUpDate: z
    .string()
    .optional()
    .or(z.literal(''))
    .transform((v) => (v ? v : undefined)),
  completed: z.boolean(),
  leadId: z
    .union([z.coerce.number(), z.literal('')])
    .optional()
    .transform((v) => (v === '' || v === undefined ? undefined : v)),
  contactId: z
    .union([z.coerce.number(), z.literal('')])
    .optional()
    .transform((v) => (v === '' || v === undefined ? undefined : v)),
});
export type ActivityFormValues = z.infer<typeof activitySchema>;
