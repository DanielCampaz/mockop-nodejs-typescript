import { parseEnv } from '@config/env.ts';

export default async function main(): Promise<void> {
  const env = parseEnv();

  console.log(`[${env.APP_NAME}] Started in "${env.NODE_ENV}" mode (log level: ${env.LOG_LEVEL}).`);
}
