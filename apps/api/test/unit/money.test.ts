import { describe, expect, it } from "vitest";

import { calculateDiscount, calculateSubtotal } from "../../src/lib/money";

describe("money helpers", () => {
  it("should calculate subtotal from cart lines", () => {
    const subtotal = calculateSubtotal([
      { quantity: 2, unitPriceSnapshotCents: 1999 },
      { quantity: 1, unitPriceSnapshotCents: 5499 }
    ]);

    expect(subtotal).toBe(9497);
  });

  it("should calculate percentage discount using floor rounding", () => {
    expect(calculateDiscount(999, 10)).toBe(99);
  });

  it("should return zero discount when percentage is non-positive", () => {
    expect(calculateDiscount(999, 0)).toBe(0);
  });
});
