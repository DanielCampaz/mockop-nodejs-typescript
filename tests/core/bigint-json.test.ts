import { registerBigIntJson } from '@core/bigint-json.ts';

describe('registerBigIntJson', () => {
  it('serializes BigInt values as strings in JSON.stringify', () => {
    registerBigIntJson();

    const payload = {
      id: 9007199254740993n,
      nested: { count: 42n },
    };

    expect(JSON.stringify(payload)).toBe('{"id":"9007199254740993","nested":{"count":"42"}}');
  });

  it('is idempotent when called multiple times', () => {
    registerBigIntJson();
    registerBigIntJson();

    expect(JSON.stringify({ value: 1n })).toBe('{"value":"1"}');
  });
});
