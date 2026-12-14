import { afterEach, describe, expect, it, vi } from 'vitest';
import { getApiHealth, getItems } from './api';

describe('shared API client', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('parses health and item responses', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    fetchMock
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ status: 'connected', database: 'connected' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ items: [{ id: 1, name: 'Example item' }] }),
      });

    await expect(getApiHealth()).resolves.toEqual({
      status: 'connected',
      database: 'connected',
    });
    await expect(getItems()).resolves.toEqual([
      { id: 1, name: 'Example item' },
    ]);
  });

  it('reports server errors and invalid response shapes', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    fetchMock
      .mockResolvedValueOnce({
        ok: false,
        status: 503,
        json: async () => ({ error: 'API unavailable' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ items: [{ id: 'not-an-id', name: 'Example' }] }),
      });

    await expect(getApiHealth()).rejects.toThrow('API unavailable');
    await expect(getItems()).rejects.toThrow(
      'The API returned an invalid item.'
    );
  });
});
