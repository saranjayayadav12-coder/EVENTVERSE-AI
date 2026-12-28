import 'fastify';

declare module 'fastify' {
  interface FastifyRequest {
    correlationId: string;
  }

  interface FastifyInstance {
    isAppShuttingDown: boolean;
  }
}
