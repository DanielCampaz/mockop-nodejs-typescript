import 'dotenv/config';
import { registerBigIntJson } from '@core/bigint-json.ts';
import main from './main.ts';

function registerShutdownHandlers(): void {
  const shutdown = (signal: NodeJS.Signals) => {
    console.log(`Received ${signal}. Shutting down gracefully...`);
    process.exit(0);
  };

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

async function bootstrap(): Promise<void> {
  registerBigIntJson();
  registerShutdownHandlers();
  await main();
}

bootstrap().catch((error: unknown) => {
  console.error('Fatal error during application startup:', error);
  process.exit(1);
});
