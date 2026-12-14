import { describe, it, expect } from 'vitest';
import { upsertSettingsPayload } from '@/lib/settings';

describe('settings', () => {
  it('filters out non-scalar fields', () => {
    const input = {
      whatsapp: '123',
      ignore: { complex: 'object' },
      phone: 456
    };
    const payload = upsertSettingsPayload(input);
    expect(payload.value).toEqual({ whatsapp: '123', phone: 456 });
    expect(payload.value).not.toHaveProperty('ignore');
  });
});