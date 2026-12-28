import { describe, expect, it, vi } from 'vitest';
import { createApiClient, type ApiClientError } from '../src/lib/api-client.js';

describe('createApiClient', () => {
  it('sends x-correlation-id header and parses JSON responses', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ status: 'ok' }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    );

    const client = createApiClient({ baseUrl: 'http://127.0.0.1:3000/', fetchImpl: fetchMock });
    const data = await client.request<{ status: string }>('/health/live', {
      correlationId: '11111111-1111-4111-8111-111111111111',
    });

    expect(data).toEqual({ status: 'ok' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe('http://127.0.0.1:3000/health/live');
    const headers = init?.headers as Record<string, string>;
    expect(headers['x-correlation-id']).toBe('11111111-1111-4111-8111-111111111111');
  });

  it('normalises RFC 9457 Problem Details responses into ApiClientError', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          type: 'urn:eventverse:error:not-found',
          title: 'Resource not found',
          status: 404,
          detail: 'No matching resource.',
          correlation_id: '22222222-2222-4222-8222-222222222222',
        }),
        {
          status: 404,
          headers: { 'content-type': 'application/problem+json' },
        },
      ),
    );

    const client = createApiClient({ baseUrl: '', fetchImpl: fetchMock });

    await expect(client.request('/api/v1/missing')).rejects.toMatchObject({
      name: 'ApiClientError',
      status: 404,
      message: 'No matching resource.',
      correlationId: '22222222-2222-4222-8222-222222222222',
    } satisfies Partial<ApiClientError>);
  });

  it('does not leak non-JSON error bodies and handles malformed 2xx payloads safely', async () => {
    const fetchError = vi.fn<typeof fetch>().mockResolvedValue(
      new Response('internal stack trace secret', {
        status: 502,
        headers: { 'content-type': 'text/plain' },
      }),
    );

    const client = createApiClient({ baseUrl: '', fetchImpl: fetchError });
    await expect(client.request('/api/v1/bad')).rejects.toMatchObject({
      name: 'ApiClientError',
      status: 502,
      message: 'HTTP 502',
    });

    const fetchMalformed = vi.fn<typeof fetch>().mockResolvedValue(
      new Response('not-json', {
        status: 200,
        headers: { 'content-type': 'text/plain' },
      }),
    );
    const malformedClient = createApiClient({ baseUrl: '', fetchImpl: fetchMalformed });
    await expect(malformedClient.request('/api/v1/odd')).rejects.toMatchObject({
      name: 'ApiClientError',
      status: 200,
      message: 'Unexpected non-JSON response received from API.',
    });
  });

  it('rejects malformed baseUrl and cross-origin absolute/protocol-relative paths', async () => {
    expect(() => createApiClient({ baseUrl: '//evil.example' })).toThrow();
    expect(() => createApiClient({ baseUrl: 'javascript:alert(1)' })).toThrow();
    expect(() => createApiClient({ baseUrl: 'example.com/api' })).toThrow();

    const fetchMock = vi.fn<typeof fetch>();
    const client = createApiClient({ baseUrl: '/api/v1', fetchImpl: fetchMock });

    await expect(client.request('//evil.example/steal')).rejects.toThrow(/forbidden/i);
    await expect(client.request('https://evil.example/steal')).rejects.toThrow(/forbidden/i);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('passes AbortSignal through to fetch for cancellation support', async () => {
    const controller = new AbortController();
    const fetchMock = vi.fn<typeof fetch>().mockImplementation((_input, init) => {
      expect(init?.signal).toBe(controller.signal);
      return Promise.resolve(new Response(null, { status: 204 }));
    });

    const client = createApiClient({ baseUrl: '', fetchImpl: fetchMock });
    const result = await client.request<void>('/health/live', { signal: controller.signal });
    expect(result).toBeUndefined();
  });
});
