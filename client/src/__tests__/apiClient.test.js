import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, apiRequest } from '../api/apiClient.js';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('apiRequest', () => {
  it('sends JSON and returns the decoded response', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      text: () => Promise.resolve('{"id":"lead-1"}'),
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(apiRequest('/api/leads', {
      method: 'POST',
      body: { name: 'Student' },
    })).resolves.toEqual({ id: 'lead-1' });

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/api\/leads$/);
    expect(options.headers.get('Content-Type')).toBe('application/json');
    expect(JSON.parse(options.body)).toEqual({ name: 'Student' });
  });

  it('surfaces API messages and status codes', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      text: () => Promise.resolve('{"message":"Invalid email or password"}'),
    }));

    await expect(apiRequest('/api/auth/login')).rejects.toMatchObject({
      name: 'ApiError',
      message: 'Invalid email or password',
      status: 401,
    });
  });

  it('handles network failures and empty logout responses explicitly', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Network unavailable')));
    await expect(apiRequest('/api/leads')).rejects.toBeInstanceOf(ApiError);

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 204,
      text: vi.fn(),
    }));
    await expect(apiRequest('/api/auth/logout')).resolves.toBeUndefined();
  });
});
