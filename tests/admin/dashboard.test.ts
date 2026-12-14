import { describe, it, expect, vi, afterEach } from 'vitest';
import { fetchDashboard } from '@/app/admin/lib/dashboard-fetch';

function mockFetch(routes: Record<string, any>) {
  const fn = vi.fn(async (url: string) => {
    const body = routes[url] ?? { success: false };
    return {
      json: async () => body,
    };
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

describe('fetchDashboard', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('returns settings object and team array on success', async () => {
    mockFetch({
      '/api/config': { success: true, data: { whatsapp: '+8801577299381' } },
      '/api/team': { success: true, data: [{ id: 1, name: 'X' }] },
    });

    const result = await fetchDashboard();

    expect(result.settings.whatsapp).toBe('+8801577299381');
    expect(result.team).toEqual([{ id: 1, name: 'X' }]);
  });

  it('defaults to empty shapes when a route reports failure', async () => {
    mockFetch({
      '/api/config': { success: false },
      '/api/team': { success: false },
    });

    const result = await fetchDashboard();

    expect(result.settings).toEqual({});
    expect(result.team).toEqual([]);
  });

  it('treats non-array team data as empty', async () => {
    mockFetch({
      '/api/config': { success: true, data: {} },
      '/api/team': { success: true, data: null },
    });

    const result = await fetchDashboard();
    expect(Array.isArray(result.team)).toBe(true);
    expect(result.team).toEqual([]);
  });
});
