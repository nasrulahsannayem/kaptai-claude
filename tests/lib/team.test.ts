import { describe, it, expect } from 'vitest';
import { normalizeTeamInput } from '@/lib/team';

describe('team', () => {
  it('validates required fields', () => {
    const input = { role: 'Guide', phone: '123' };
    const r = normalizeTeamInput(input);
    expect(r).toHaveProperty('error');
  });

  it('validates image URL', () => {
    const input = { name: 'Arif', role: 'Guide', phone: '123', image: 'not-a-url' };
    const r = normalizeTeamInput(input);
    expect(r).toHaveProperty('error');
  });

  it('accepts valid input', () => {
    const input = { name: 'Arif', role: 'Guide', phone: '123', image: 'https://img.com/a.jpg' };
    const r = normalizeTeamInput(input);
    expect(r).not.toHaveProperty('error');
  });
});