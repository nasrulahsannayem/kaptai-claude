import { NextResponse } from 'next/server';
import { db } from '@/db';
import { bookings } from '@/db/schema';
import { validateBooking } from '@/lib/booking';
import { notifyBookingAdmin } from '@/lib/booking-notify';
import { isDatabaseConfigured, isDbUnavailableError } from '@/lib/db-error';

// POST /api/bookings - Submit booking request (public)
export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Validate input
    const validation = validateBooking(body);
    if (!validation.ok) {
      return NextResponse.json(
        { success: false, error: 'Validation failed', details: validation.fieldErrors },
        { status: 400 }
      );
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        {
          success: false,
          code: 'DB_UNAVAILABLE',
          error: 'Booking database is currently unavailable. Please confirm via WhatsApp.',
        },
        { status: 503 }
      );
    }

    const { name, email, phone, staySlug, checkIn, checkOut, guests } = validation.data;

    // Insert booking
    const result = await db.insert(bookings).values({
      name,
      email,
      phone,
      staySlug,
      checkIn: new Date(checkIn),
      checkOut: new Date(checkOut),
      guests,
      status: 'pending',
    });
    const bookingId = result[0].insertId;

    try {
      notifyBookingAdmin({
        id: bookingId,
        name,
        email,
        phone,
        staySlug,
        checkIn: new Date(checkIn),
        checkOut: new Date(checkOut),
      });
    } catch (err) {
      console.error('[api/bookings] Notification failed:', err);
    }

    return NextResponse.json({
      success: true,
      data: { id: bookingId },
      message: 'Booking request submitted successfully. We will contact you shortly.',
    });
  } catch (error: unknown) {
    console.error('[api/bookings] POST error:', error);
    if (isDbUnavailableError(error)) {
      return NextResponse.json(
        {
          success: false,
          code: 'DB_UNAVAILABLE',
          error: 'Booking database is currently unavailable. Please confirm via WhatsApp.',
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { success: false, error: 'Failed to submit booking' },
      { status: 500 }
    );
  }
}
