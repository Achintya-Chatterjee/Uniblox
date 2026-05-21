import { describe, expect, it } from "vitest";

import { isOrderEligibleForReward } from "../../src/lib/reward";

describe("reward eligibility", () => {
  it("should return true for every nth order when policy is active", () => {
    expect(isOrderEligibleForReward(6, 3, true)).toBe(true);
  });

  it("should return false when policy is inactive", () => {
    expect(isOrderEligibleForReward(6, 3, false)).toBe(false);
  });

  it("should return false when nthOrder is invalid", () => {
    expect(isOrderEligibleForReward(6, 0, true)).toBe(false);
  });
});
