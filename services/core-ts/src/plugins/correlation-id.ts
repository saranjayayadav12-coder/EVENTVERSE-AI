import { randomUUID } from 'node:crypto';
import type { FastifyInstance } from 'fastify';

const CORRELATION_ID_HEADER = 'x-correlation-id';
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function resolveCorrelationId(raw: string | string[] | undefined): string {
  const candidate = Array.isArray(raw) ? raw[0] : raw;
  if (typeof candidate === 'string' && UUID_PATTERN.test(candidate.trim())) {
    return candidate.trim().toLowerCase();
  }
  return randomUUID();
}

export function registerCorrelationId(app: FastifyInstance): void {
  app.decorateRequest('correlationId', '');

  app.addHook('onRequest', (request, reply, done) => {
    const correlationId = resolveCorrelationId(request.headers[CORRELATION_ID_HEADER]);
    request.correlationId = correlationId;
    reply.header(CORRELATION_ID_HEADER, correlationId);
    done();
  });
}
