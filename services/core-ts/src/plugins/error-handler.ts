import type { FastifyError, FastifyInstance } from 'fastify';
import { AppError, toProblemDetails } from '../common/errors/app-error.js';

const PROBLEM_JSON_CONTENT_TYPE = 'application/problem+json';

export function registerErrorHandlers(app: FastifyInstance): void {
  app.setNotFoundHandler((request, reply) => {
    const problem = toProblemDetails({
      type: 'urn:eventverse:error:not-found',
      title: 'Resource not found',
      status: 404,
      detail: 'The requested resource does not exist.',
      instance: request.url,
      correlationId: request.correlationId,
    });

    return reply.status(404).type(PROBLEM_JSON_CONTENT_TYPE).send(problem);
  });

  app.setErrorHandler((error: FastifyError | AppError | Error, request, reply) => {
    if (error instanceof AppError) {
      const problem = toProblemDetails({
        type: error.type,
        title: error.title,
        status: error.statusCode,
        ...(error.detail !== undefined ? { detail: error.detail } : {}),
        instance: request.url,
        correlationId: request.correlationId,
        ...(error.errors !== undefined ? { errors: error.errors } : {}),
      });

      return reply.status(error.statusCode).type(PROBLEM_JSON_CONTENT_TYPE).send(problem);
    }

    const fastifyError = error as FastifyError;
    if (fastifyError.validation !== undefined) {
      const problem = toProblemDetails({
        type: 'urn:eventverse:error:validation-failed',
        title: 'Request validation failed',
        status: 400,
        detail: 'One or more request parameters failed validation.',
        instance: request.url,
        correlationId: request.correlationId,
      });

      return reply.status(400).type(PROBLEM_JSON_CONTENT_TYPE).send(problem);
    }

    const statusCode =
      typeof fastifyError.statusCode === 'number' &&
      fastifyError.statusCode >= 400 &&
      fastifyError.statusCode < 600
        ? fastifyError.statusCode
        : 500;

    if (statusCode >= 500) {
      request.log.error(
        { err: error, correlation_id: request.correlationId },
        'Unhandled server error',
      );
    }

    const problem = toProblemDetails({
      type:
        statusCode >= 500
          ? 'urn:eventverse:error:internal-server-error'
          : 'urn:eventverse:error:request-failed',
      title: statusCode >= 500 ? 'Internal server error' : 'Request failed',
      status: statusCode,
      detail:
        statusCode >= 500
          ? 'An unexpected error occurred. Reference correlation_id for diagnostics.'
          : fastifyError.message,
      instance: request.url,
      correlationId: request.correlationId,
    });

    return reply.status(statusCode).type(PROBLEM_JSON_CONTENT_TYPE).send(problem);
  });
}
