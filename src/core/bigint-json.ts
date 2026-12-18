interface BigIntWithToJSON {
  toJSON?: (this: bigint) => string;
}

/**
 * Enables JSON.stringify serialization for BigInt values by converting them to strings.
 */
export function registerBigIntJson(): void {
  const prototype = BigInt.prototype as unknown as BigIntWithToJSON;

  if (typeof prototype.toJSON !== 'function') {
    prototype.toJSON = function toJSON(this: bigint): string {
      return this.toString();
    };
  }
}
