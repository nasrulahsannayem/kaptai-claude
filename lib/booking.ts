import { z } from 'zod';

export type BookingInput = z.infer<typeof BookingSchema>;
export type BookingValidationError = { ok: false; fieldErrors: Record<string, string[]> };
export type BookingValidResult = { ok: true; data: BookingInput };

export const BookingSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  staySlug: z.string().min(1, 'Stay type is required'),
  checkIn: z.string().refine((v) => !isNaN(Date.parse(v)), 'Invalid check-in date'),
  checkOut: z.string().refine((v) => !isNaN(Date.parse(v)), 'Invalid check-out date'),
  guests: z.number().int().min(1, 'At least 1 guest required'),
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