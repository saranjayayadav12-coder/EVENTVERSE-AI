import type { FastifyInstance } from 'fastify';
import type { AppConfig } from '../config/env.js';
import { healthPlugin } from '../plugins/health.js';

/**
 * Registers operational routes separately from future /api/v1 business routes.
 * Note on ADR-020: Fastify defaults to Ajv Draft-07. When shared OpenAPI 3.1 /
 * JSON Schema Draft 2020-12 schemas are wired in a later milestone, configure
 * Ajv2020 (ajv/dist/2020 + ajv-formats) explicitly before registering them.
 */
export async function registerRoutes(app: FastifyInstance, config: AppConfig): Promise<void> {
  await app.register(healthPlugin, { config });
}
