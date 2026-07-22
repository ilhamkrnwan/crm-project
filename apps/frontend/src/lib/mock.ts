import { fakerID_ID as faker } from '@faker-js/faker';

/**
 * Shared mock-data utilities for the demo build. Every feature seeds faker with
 * a stable number so generated fixtures stay identical across renders.
 */
export { faker };

/** Format a number as Indonesian Rupiah. */
export function idr(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(value);
}

/** Build an array of `n` items from a factory. */
export function times<T>(n: number, factory: (index: number) => T): T[] {
  return Array.from({ length: n }, (_, i) => factory(i));
}

/** Deterministic fixtures: call once at module top with a unique seed. */
export function seed(value: number): void {
  faker.seed(value);
}
