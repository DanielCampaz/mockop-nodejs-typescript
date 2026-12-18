import type { ClassDecoratorFn, DecoratorFactory, MethodDecoratorFn } from '@decorators/types.ts';

describe('TC39 Stage 3 decorator types', () => {
  it('types method decorator factories and wraps target functions cleanly', () => {
    const calls: string[] = [];

    const createTraceDecorator: DecoratorFactory<
      [label: string],
      MethodDecoratorFn<unknown, [number], number>
    > = (label) => (target, context) => {
      return function (this: unknown, value: number): number {
        calls.push(`${label}:${String(context.name)}:${value}`);
        return target.call(this, value);
      };
    };

    const decorator = createTraceDecorator('calc');
    const context = {
      kind: 'method',
      name: 'double',
      static: false,
      private: false,
      access: {
        has: () => true,
        get: () => (n: number) => n * 2,
      },
      addInitializer: () => undefined,
      metadata: {},
    } satisfies ClassMethodDecoratorContext<unknown, (this: unknown, value: number) => number>;

    const wrapped = decorator((n: number) => n * 2, context);

    expect(typeof wrapped).toBe('function');
    expect(wrapped?.(21)).toBe(42);
    expect(calls).toEqual(['calc:double:21']);
  });

  it('types class decorators returning the original or enhanced constructor', () => {
    const sealed: ClassDecoratorFn = (target, context) => {
      expect(context.kind).toBe('class');
      Object.seal(target);
      return target;
    };

    class Sample {}
    const context = {
      kind: 'class',
      name: 'Sample',
      addInitializer: () => undefined,
      metadata: {},
    } satisfies ClassDecoratorContext<typeof Sample>;

    const result = sealed(Sample, context);

    expect(result).toBe(Sample);
    expect(Object.isSealed(Sample)).toBe(true);
  });
});
