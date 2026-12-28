import Fastify, { type FastifyInstance } from 'fastify';
import { createLoggerOptions } from '../common/logging/logger-options.js';
import type { AppConfig } from '../config/env.js';
import { registerCorrelationId } from '../plugins/correlation-id.js';
import { registerErrorHandlers } from '../plugins/error-handler.js';
import { registerRoutes } from './register-routes.js';

export type BuildAppOptions = Readonly<{
  config: AppConfig;
}>;

/**
 * Constructs a fully encapsulated Fastify application instance without binding
 * a network port so it can be exercised directly via fastify.inject() in tests.
 */
export async function buildApp(options: BuildAppOptions): Promise<FastifyInstance> {
  const { config } = options;

  const app = Fastify({
    logger: createLoggerOptions(config),
    requestIdHeader: 'x-correlation-id',
  });

  app.decorate('isAppShuttingDown', false);
  app.addHook('onClose', () => {
    app.isAppShuttingDown = true;
    return Promise.resolve();
  });

  registerCorrelationId(app);
  registerErrorHandlers(app);
  await registerRoutes(app, config);

  return app;
}
