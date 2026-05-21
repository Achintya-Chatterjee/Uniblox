import { randomBytes } from "node:crypto";

/**
 * Creates a readable, collision-resistant discount code.
 *
 * @param prefix Human-readable code prefix (for example `RW`).
 * @param length Random suffix length.
 * @returns Discount code in the format `<prefix>-<suffix>`.
 */
export function generateDiscountCode(prefix: string, length: number): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(length);

  let suffix = "";
  for (let index = 0; index < length; index += 1) {
    suffix += alphabet[bytes[index] % alphabet.length];
  }

  return `${prefix}-${suffix}`;
}
