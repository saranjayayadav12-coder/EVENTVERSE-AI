import { buildApp } from './app/build-app.js';
import { loadConfig } from './config/env.js';

async function main(): Promise<void> {
  const config = loadConfig();
  const app = await buildApp({ config });

  let shuttingDown = false;
  const shutdown = (signal: NodeJS.Signals): void => {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    app.isAppShuttingDown = true;
    app.log.info({ signal }, 'Graceful shutdown initiated');

    const forceExitTimer = setTimeout(() => {
      app.log.error({ timeout_ms: config.shutdownTimeoutMs }, 'Forced exit after shutdown timeout');
      process.exit(1);
    }, config.shutdownTimeoutMs);
    forceExitTimer.unref();

    void app
      .close()
      .then(() => {
        clearTimeout(forceExitTimer);
        app.log.info('Server closed cleanly');
        process.exit(0);
      })
      .catch((error: unknown) => {
        clearTimeout(forceExitTimer);
        app.log.error({ err: error }, 'Error during graceful shutdown');
        process.exit(1);
      });
  };

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);

  await app.listen({ host: config.host, port: config.port });
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : 'Unknown fatal startup error';
  process.stderr.write(`${JSON.stringify({ level: 'fatal', msg: message })}\n`);
  process.exit(1);
});
