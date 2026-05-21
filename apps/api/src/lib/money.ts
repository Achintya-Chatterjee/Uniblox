/**
 * Lightweight pricing line shape used for deterministic money calculations.
 */
export type PricedLine = {
  quantity: number;
  unitPriceSnapshotCents: number;
};

/**
 * Calculates cart subtotal from quantity and unit-price snapshots.
 *
 * @param lines Cart or order lines with quantity and price snapshots.
 * @returns Subtotal in cents.
 */
export function calculateSubtotal(lines: PricedLine[]): number {
  return lines.reduce((total, line) => total + line.quantity * line.unitPriceSnapshotCents, 0);
}

/**
 * Calculates discount amount using floor rounding to cents.
 *
 * @param subtotalCents Subtotal in cents.
 * @param percentOff Percentage discount to apply.
 * @returns Discount amount in cents.
 */
export function calculateDiscount(subtotalCents: number, percentOff: number): number {
  if (percentOff <= 0) {
    return 0;
  }

  return Math.floor((subtotalCents * percentOff) / 100);
}
