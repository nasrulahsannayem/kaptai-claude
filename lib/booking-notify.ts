export interface BookingForNotify {
  id: number;
  name: string;
  email: string;
  phone: string;
  staySlug: string;
  checkIn: Date;
  checkOut: Date;
}

export function notifyBookingAdmin(b: BookingForNotify): 'sent' | 'logged' {
  if (process.env.WHATSAPP_ADMIN) {
    // TODO: Actually send WhatsApp via API
    return 'sent';
  }
  console.log('[BookingNotify] Admin notification:', b);
  return 'logged';
}
