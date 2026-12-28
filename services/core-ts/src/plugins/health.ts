import type { FastifyPluginAsync } from 'fastify';
import type { AppConfig } from '../config/env.js';

type HealthPluginOptions = Readonly<{
  config: AppConfig;
}>;

/**
 * Operational health endpoints kept separate from future /api/v1 business routes.
 * Reports ONLY actual application lifecycle state — external dependencies
 * (PostgreSQL, Redis, NATS JetStream) are intentionally NOT claimed as healthy
 * until they are integrated.
 */
export const healthPlugin: FastifyPluginAsync<HealthPluginOptions> = (app, opts) => {
  app.get('/health/live', () => {
    return {
      status: 'ok',
      service: opts.config.serviceName,
    };
  });

  app.get('/health/ready', (_request, reply) => {
    if (app.isAppShuttingDown) {
      return reply.status(503).send({
        status: 'not_ready',
        service: opts.config.serviceName,
        reason: 'shutting_down',
        dependencies: {},
      });
    }

    return reply.status(200).send({
      status: 'ready',
      service: opts.config.serviceName,
      dependencies: {},
    });
  });

  return Promise.resolve();
};
