import { randomUUID } from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app/build-app.js';
import { AppError } from '../../src/common/errors/app-error.js';
import { loadConfig } from '../../src/config/env.js';

const testConfig = loadConfig({
  NODE_ENV: 'test',
  LOG_LEVEL: 'silent',
  HOST: '127.0.0.1',
  PORT: '0',
  SERVICE_NAME: 'eventverse-core-ts-test',
});

describe('core-ts Fastify application foundation', () => {
  let appToClose: Awaited<ReturnType<typeof buildApp>> | undefined;

  afterEach(async () => {
    if (appToClose !== undefined) {
      await appToClose.close();
      appToClose = undefined;
    }
  });

  it('returns liveness state on GET /health/live', async () => {
    const app = await buildApp({ config: testConfig });
    appToClose = app;

    const response = await app.inject({ method: 'GET', url: '/health/live' });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      status: 'ok',
      service: 'eventverse-core-ts-test',
    });
  });

  it('returns actual readiness state without faking unintegrated dependencies', async () => {
    const app = await buildApp({ config: testConfig });
    appToClose = app;

    const response = await app.inject({ method: 'GET', url: '/health/ready' });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      status: 'ready',
      service: 'eventverse-core-ts-test',
      dependencies: {},
    });

    app.isAppShuttingDown = true;
    const shuttingDownResponse = await app.inject({ method: 'GET', url: '/health/ready' });
    expect(shuttingDownResponse.statusCode).toBe(503);
    expect(shuttingDownResponse.json()).toEqual({
      status: 'not_ready',
      service: 'eventverse-core-ts-test',
      reason: 'shutting_down',
      dependencies: {},
    });
  });

  it('propagates valid x-correlation-id and replaces invalid values with a UUID', async () => {
    const app = await buildApp({ config: testConfig });
    appToClose = app;

    const providedId = randomUUID();
    const echoed = await app.inject({
      method: 'GET',
      url: '/health/live',
      headers: { 'x-correlation-id': providedId },
    });
    expect(echoed.headers['x-correlation-id']).toBe(providedId);

    const replaced = await app.inject({
      method: 'GET',
      url: '/health/live',
      headers: { 'x-correlation-id': 'not-a-valid-uuid' },
    });
    const generated = replaced.headers['x-correlation-id'];
    expect(typeof generated).toBe('string');
    expect(generated).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
    expect(generated).not.toBe('not-a-valid-uuid');
  });

  it('returns RFC 9457 Problem Details on 404 routes and typed AppError', async () => {
    const app = await buildApp({ config: testConfig });
    appToClose = app;

    app.get('/__test__/app-error', () => {
      throw new AppError({
        statusCode: 409,
        type: 'urn:eventverse:error:conflict',
        title: 'Conflict',
        detail: 'Simulated conflict',
      });
    });

    const notFound = await app.inject({ method: 'GET', url: '/does-not-exist' });
    expect(notFound.statusCode).toBe(404);
    expect(notFound.headers['content-type']).toContain('application/problem+json');
    expect(notFound.json()).toMatchObject({
      type: 'urn:eventverse:error:not-found',
      title: 'Resource not found',
      status: 404,
      correlation_id: notFound.headers['x-correlation-id'],
    });

    const conflict = await app.inject({ method: 'GET', url: '/__test__/app-error' });
    expect(conflict.statusCode).toBe(409);
    expect(conflict.headers['content-type']).toContain('application/problem+json');
    expect(conflict.json()).toMatchObject({
      type: 'urn:eventverse:error:conflict',
      title: 'Conflict',
      status: 409,
      detail: 'Simulated conflict',
      correlation_id: conflict.headers['x-correlation-id'],
    });
  });

  it('redacts internal details on unexpected 500 errors', async () => {
    const app = await buildApp({ config: testConfig });
    appToClose = app;

    app.get('/__test__/boom', () => {
      throw new Error('sensitive internal stack info');
    });

    const response = await app.inject({ method: 'GET', url: '/__test__/boom' });
    expect(response.statusCode).toBe(500);
    expect(response.headers['content-type']).toContain('application/problem+json');
    const body = response.json<Record<string, unknown>>();
    expect(body['type']).toBe('urn:eventverse:error:internal-server-error');
    expect(JSON.stringify(body)).not.toContain('sensitive internal stack info');
  });

  it('starts on an ephemeral port and shuts down cleanly', async () => {
    const app = await buildApp({ config: testConfig });
    appToClose = app;

    const address = await app.listen({ host: '127.0.0.1', port: 0 });
    expect(address).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/);

    const response = await fetch(`${address}/health/live`);
    expect(response.status).toBe(200);

    await app.close();
    expect(app.isAppShuttingDown).toBe(true);
    appToClose = undefined;
  });
});
