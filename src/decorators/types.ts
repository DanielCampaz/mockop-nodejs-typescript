/**
 * src/decorators/types.ts
 * Typing helpers for native TC39 Stage 3 decorators (without experimentalDecorators).
 * Reference: https://github.com/tc39/proposal-decorators
 */

/* ============================================================
 * 1. CLASS DECORATOR
 * Signature: (target: Class, context: ClassDecoratorContext) => Class | void
 * ============================================================ */

export type ClassDecoratorFn<This = unknown, Args extends unknown[] = unknown[]> = (
  target: new (...args: Args) => This,
  context: ClassDecoratorContext<new (...args: Args) => This>,
) => (new (...args: Args) => This) | void;

/* ============================================================
 * 2. METHOD DECORATOR
 * Signature: (target: Function, context: ClassMethodDecoratorContext) => Function | void
 * ============================================================ */

export type MethodDecoratorFn<
  This = unknown,
  Args extends unknown[] = unknown[],
  Return = unknown,
> = (
  target: (this: This, ...args: Args) => Return,
  context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => Return>,
) => ((this: This, ...args: Args) => Return) | void;

/* ============================================================
 * 3. FIELD DECORATOR
 * Signature: (target: undefined, context: ClassFieldDecoratorContext) => (initialValue) => value | void
 * ============================================================ */

export type FieldDecoratorFn<This = unknown, Value = unknown> = (
  target: undefined,
  context: ClassFieldDecoratorContext<This, Value>,
) => ((initialValue: Value) => Value) | void;

/* ============================================================
 * 4. GETTER / SETTER DECORATORS
 * ============================================================ */

export type GetterDecoratorFn<This = unknown, Return = unknown> = (
  target: (this: This) => Return,
  context: ClassGetterDecoratorContext<This, Return>,
) => ((this: This) => Return) | void;

export type SetterDecoratorFn<This = unknown, Value = unknown> = (
  target: (this: This, value: Value) => void,
  context: ClassSetterDecoratorContext<This, Value>,
) => ((this: This, value: Value) => void) | void;

/* ============================================================
 * 5. ACCESSOR DECORATOR (auto-accessor `accessor` fields)
 * Signature: (target: ClassAccessorDecoratorTarget, context) => ClassAccessorDecoratorResult | void
 * ============================================================ */

export type AccessorDecoratorFn<This = unknown, Value = unknown> = (
  target: ClassAccessorDecoratorTarget<This, Value>,
  context: ClassAccessorDecoratorContext<This, Value>,
) => ClassAccessorDecoratorResult<This, Value> | void;

/* ============================================================
 * 6. GENERIC DECORATOR FACTORY
 * For decorators accepting arguments, e.g. @Tag('internal')
 * ============================================================ */

export type DecoratorFactory<
  DecoratorArgs extends unknown[],
  Decorator extends (...args: never[]) => unknown,
> = (...args: DecoratorArgs) => Decorator;

/* ============================================================
 * 7. METADATA HELPER (for use with context.metadata)
 * Shared metadata object across decorators on the same class via Symbol.metadata.
 * ============================================================ */

export type DecoratorMetadataRecord = Record<PropertyKey, unknown>;

declare global {
  interface SymbolConstructor {
    readonly metadata: unique symbol;
  }
}

/* ============================================================
 * 8. CONVENIENCE UNION OF CONTEXT TYPES
 * ============================================================ */

export type AnyDecoratorContext =
  | ClassDecoratorContext
  | ClassMethodDecoratorContext
  | ClassFieldDecoratorContext
  | ClassGetterDecoratorContext
  | ClassSetterDecoratorContext
  | ClassAccessorDecoratorContext;
