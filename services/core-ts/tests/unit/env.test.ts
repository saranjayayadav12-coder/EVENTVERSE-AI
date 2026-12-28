import { describe, expect, it } from 'vitest';
import { ConfigValidationError, loadConfig } from '../../src/config/env.js';

describe('loadConfig', () => {
  it('applies safe defaults when optional variables are omitted', () => {
    const config = loadConfig({});

    expect(config.nodeEnv).toBe('development');
    expect(config.host).toBe('127.0.0.1');
    expect(config.port).toBe(3000);
    expect(config.logLevel).toBe('info');
    expect(config.shutdownTimeoutMs).toBe(10000);
    expect(config.serviceName).toBe('eventverse-core-ts');
    expect(Object.isFrozen(config)).toBe(true);
  });

  it('parses valid explicit environment variables', () => {
    const config = loadConfig({
      NODE_ENV: 'production',
      HOST: '0.0.0.0',
      PORT: '8080',
      LOG_LEVEL: 'warn',
      SHUTDOWN_TIMEOUT_MS: '15000',
      SERVICE_NAME: 'core-api',
    });

    expect(config).toEqual({
      nodeEnv: 'production',
      host: '0.0.0.0',
      port: 8080,
      logLevel: 'warn',
      shutdownTimeoutMs: 15000,
      serviceName: 'core-api',
    });
  });

  it('fails fast with ConfigValidationError on invalid PORT and NODE_ENV', () => {
    expect(() =>
      loadConfig({
        NODE_ENV: 'invalid-env',
        PORT: '99999',
        SHUTDOWN_TIMEOUT_MS: '50',
      }),
    ).toThrow(ConfigValidationError);

    try {
      loadConfig({ NODE_ENV: 'invalid-env', PORT: 'not-a-number' });
      expect.unreachable('Expected ConfigValidationError to be thrown');
    } catch (error) {
      expect(error).toBeInstanceOf(ConfigValidationError);
      const validationError = error as ConfigValidationError;
      const fields = validationError.issues.map((i) => i.field);
      expect(fields).toContain('NODE_ENV');
      expect(fields).toContain('PORT');
    }
  });
});
