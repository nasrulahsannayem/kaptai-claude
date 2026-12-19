import { NextResponse } from 'next/server';
import { db } from '@/db';
import { bookings } from '@/db/schema';
import { validateBooking } from '@/lib/booking';
import { calculateBookingEstimate } from '@/lib/booking-estimate';
import { notifyBookingAdmin } from '@/lib/booking-notify';
import { isDatabaseConfigured, isDbUnavailableError } from '@/lib/db-error';
import { getStayTypes } from '@/lib/db-content';

// POST /api/bookings - Submit booking request (public)
export async function POST(request: Request) {
  try {
    const body = await request.json();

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

    const { name, email, phone, staySlug, checkIn, checkOut, guests, address, nid, trxId } =
      validation.data;

    // Authoritative server-side estimate so callers cannot tamper with price
    const estimate = calculateBookingEstimate({
      staySlug,
      guests,
      checkIn,
      checkOut,
    });

    const staysMap = await getStayTypes();
    const matchedStay = staysMap[estimate.staySlug];
    const roomLabel = matchedStay ? matchedStay.badge.en : estimate.stayName.en;
    const totalAmount = Number(estimate.total.toFixed(2));

    const result = await db.insert(bookings).values({
      guestName: name,
      email,
      phone,
      room: roomLabel,
      staySlug: estimate.staySlug,
      checkIn: new Date(checkIn),
      checkOut: new Date(checkOut),
      guests,
      amount: totalAmount.toFixed(2),
      discount: '0.00',
      paidAmount: '0.00',
      dueAmount: totalAmount.toFixed(2),
      status: 'pending',
      address: address || null,
      nid: nid || null,
      trxId: trxId || null,
      createdBy: 'Website',
      updatedBy: 'Website',
    });
    const bookingId = result[0].insertId;

    try {
      notifyBookingAdmin({
        id: bookingId,
        name,
        email,
        phone,
        staySlug: estimate.staySlug,
        checkIn: new Date(checkIn),
        checkOut: new Date(checkOut),
      });
    } catch (err) {
      console.error('[api/bookings] Notification failed:', err);
    }

    return NextResponse.json({
      success: true,
      data: {
        id: bookingId,
        estimatedTotal: totalAmount,
        advanceRequired: estimate.advance,
      },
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
