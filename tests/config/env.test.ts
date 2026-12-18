import { parseEnv } from '@config/env.ts';

describe('parseEnv', () => {
  it('returns default values when environment variables are omitted', () => {
    const env = parseEnv({});

    expect(env).toEqual({
      NODE_ENV: 'development',
      APP_NAME: 'mockop-nodejs-typescript',
      LOG_LEVEL: 'info',
    });
  });

  it('parses valid custom environment variables', () => {
    const env = parseEnv({
      NODE_ENV: 'production',
      APP_NAME: 'custom-service',
      LOG_LEVEL: 'warn',
    });

    expect(env).toEqual({
      NODE_ENV: 'production',
      APP_NAME: 'custom-service',
      LOG_LEVEL: 'warn',
    });
  });

  it('throws a descriptive error when environment variables are invalid', () => {
    expect(() =>
      parseEnv({
        NODE_ENV: 'staging',
        LOG_LEVEL: 'verbose',
      }),
    ).toThrow(/Invalid environment variables/);
  });
});
