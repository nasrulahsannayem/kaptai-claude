import { describe, it, expect, vi } from 'vitest';
import { notifyBookingAdmin } from '@/lib/booking-notify';

describe('notifyBookingAdmin', () => {
  it('logs if WHATSAPP_ADMIN is not set', () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const result = notifyBookingAdmin({ id: 1, name: 'Arif' } as any);
    expect(result).toBe('logged');
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });
});