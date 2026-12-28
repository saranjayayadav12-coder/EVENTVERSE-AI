import { z } from 'zod';

const NODE_ENV_VALUES = ['development', 'test', 'staging', 'production'] as const;
const LOG_LEVEL_VALUES = ['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'] as const;

const envSchema = z.object({
  NODE_ENV: z.enum(NODE_ENV_VALUES).default('development'),
  HOST: z.string().trim().min(1).default('127.0.0.1'),
  PORT: z.coerce.number().int().min(0).max(65535).default(3000),
  LOG_LEVEL: z.enum(LOG_LEVEL_VALUES).default('info'),
  SHUTDOWN_TIMEOUT_MS: z.coerce.number().int().min(1000).max(60000).default(10000),
  SERVICE_NAME: z.string().trim().min(1).max(64).default('eventverse-core-ts'),
});

export type AppConfig = Readonly<{
  nodeEnv: (typeof NODE_ENV_VALUES)[number];
  host: string;
  port: number;
  logLevel: (typeof LOG_LEVEL_VALUES)[number];
  shutdownTimeoutMs: number;
  serviceName: string;
}>;

export class ConfigValidationError extends Error {
  public readonly issues: ReadonlyArray<{ field: string; message: string }>;

  public constructor(issues: ReadonlyArray<{ field: string; message: string }>) {
    const summary = issues.map((i) => `${i.field}: ${i.message}`).join('; ');
    super(`Invalid environment configuration: ${summary}`);
    this.name = 'ConfigValidationError';
    this.issues = issues;
  }
}

export function loadConfig(source: NodeJS.ProcessEnv = process.env): AppConfig {
  const result = envSchema.safeParse(source);

  if (!result.success) {
    const issues = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || 'env',
      message: issue.message,
    }));
    throw new ConfigValidationError(issues);
  }

  return Object.freeze({
    nodeEnv: result.data.NODE_ENV,
    host: result.data.HOST,
    port: result.data.PORT,
    logLevel: result.data.LOG_LEVEL,
    shutdownTimeoutMs: result.data.SHUTDOWN_TIMEOUT_MS,
    serviceName: result.data.SERVICE_NAME,
  });
}
