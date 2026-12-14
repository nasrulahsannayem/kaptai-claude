import { describe, it, expect } from 'vitest';
import { getPageContent } from '@/lib/db-content';

describe('Task 1 & Task 4: Wire DB-content layer & TeamSection', () => {
  it('getPageContent resolves database fallback structures properly', async () => {
    const content = await getPageContent();
    expect(content).toBeDefined();
    expect(content.TEAM_MEMBERS).toBeDefined();
    expect(Array.isArray(content.TEAM_MEMBERS)).toBe(true);
  });
});
