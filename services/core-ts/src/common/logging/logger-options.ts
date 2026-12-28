import type { FastifyServerOptions } from 'fastify';
import type { AppConfig } from '../../config/env.js';

const REDACTED_PATHS = [
  'req.headers.authorization',
  'req.headers.cookie',
  'req.headers["x-api-key"]',
  'res.headers["set-cookie"]',
];

export function createLoggerOptions(
  config: AppConfig,
): NonNullable<FastifyServerOptions['logger']> {
  return {
    level: config.logLevel,
    base: {
      service: config.serviceName,
      env: config.nodeEnv,
    },
    redact: {
      paths: REDACTED_PATHS,
      censor: '[REDACTED]',
    },
  };
}
