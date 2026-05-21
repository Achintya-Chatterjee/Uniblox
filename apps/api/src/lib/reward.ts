/**
 * Evaluates whether a given order sequence qualifies for the nth-order reward.
 *
 * @param sequenceNumber Auto-incremented order sequence number.
 * @param nthOrder Reward cadence (every nth order).
 * @param isPolicyActive Whether the reward policy is active.
 * @returns True if the order qualifies for reward coupon generation.
 */
export function isOrderEligibleForReward(
  sequenceNumber: number,
  nthOrder: number,
  isPolicyActive: boolean
): boolean {
  if (!isPolicyActive || nthOrder <= 0) {
    return false;
  }

  return sequenceNumber % nthOrder === 0;
}
