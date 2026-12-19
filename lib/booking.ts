import { z } from 'zod';

export type BookingInput = z.infer<typeof BookingSchema>;
export type BookingValidationError = { ok: false; fieldErrors: Record<string, string[]> };
export type BookingValidResult = { ok: true; data: BookingInput };

export const BookingSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(255),
  email: z.string().trim().email('Invalid email address').max(255),
  phone: z
    .string()
    .trim()
    .refine((v) => v.replace(/\D/g, '').length >= 10, 'Phone number must be at least 10 digits')
    .refine((v) => v.length <= 50, 'Phone number is too long'),
  staySlug: z.string().trim().min(1, 'Stay type is required').max(191),
  checkIn: z.string().refine((v) => !isNaN(Date.parse(v)), 'Invalid check-in date'),
  checkOut: z.string().refine((v) => !isNaN(Date.parse(v)), 'Invalid check-out date'),
  guests: z.coerce.number().int().min(1, 'At least 1 guest required').max(100),
  address: z.string().trim().max(255).optional(),
  nid: z.string().trim().max(50).optional(),
  trxId: z.string().trim().max(100).optional(),
}).refine(
  (data) => Date.parse(data.checkOut) > Date.parse(data.checkIn),
  {
    message: 'Check-out date must be after check-in date',
    path: ['checkOut'],
  }
);

export function validateBooking(body: unknown): BookingValidationError | BookingValidResult {
  const parsed = BookingSchema.safeParse(body);
  if (!parsed.success) {
    return { ok: false, fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]> };
  }
  return { ok: true, data: parsed.data };
}
