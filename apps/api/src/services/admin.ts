import { Prisma } from "@prisma/client";
import type { AdminStatsResponse, GenerateDiscountResponse } from "@uniblox/shared";

import { config } from "../lib/config";
import { generateDiscountCode } from "../lib/discount-code";
import { AppError } from "../lib/errors";
import { isOrderEligibleForReward } from "../lib/reward";
import { DiscountRepository } from "../repositories/discount";
import { OrderRepository } from "../repositories/order";

const orderRepository = new OrderRepository();
const discountRepository = new DiscountRepository();

/**
 * Admin use-cases for reward code generation and reporting.
 */
export class AdminService {
  /**
   * Generates or returns reward discount code for an eligible order.
   *
   * @param orderId Numeric order sequence id.
   * @returns Discount generation response payload.
   * @throws {AppError} When order does not exist or is not eligible.
   */
  async generateDiscount(orderId: number): Promise<GenerateDiscountResponse> {
    const order = await orderRepository.findById(orderId);

    if (!order) {
      throw new AppError(404, "ORDER_NOT_FOUND", "Order not found");
    }

    const policy = await discountRepository.getPolicy();

    if (!policy) {
      throw new AppError(500, "DISCOUNT_POLICY_NOT_FOUND", "Discount policy not found");
    }

    const eligible = isOrderEligibleForReward(order.id, policy.nthOrder, policy.isActive);

    if (!eligible) {
      throw new AppError(400, "ORDER_NOT_ELIGIBLE_FOR_REWARD", "Order is not eligible for reward coupon");
    }

    const existing = await discountRepository.findByGeneratedOrderId(order.id);

    if (existing) {
      return {
        orderId: order.publicId,
        code: existing.code,
        percentOff: existing.percentOff,
        status: existing.status,
        alreadyExisted: true
      };
    }

    for (let attempt = 0; attempt < 10; attempt += 1) {
      const code = generateDiscountCode(config.discountCodePrefix, config.discountCodeLength);

      try {
        // Unique constraint collisions are retried with a new random code.
        const created = await discountRepository.createForOrder({
          code,
          percentOff: policy.rewardPercentOff,
          generatedFromOrderId: order.id
        });

        return {
          orderId: order.publicId,
          code: created.code,
          percentOff: created.percentOff,
          status: created.status,
          alreadyExisted: false
        };
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
          continue;
        }

        throw error;
      }
    }

    throw new AppError(500, "DISCOUNT_CODE_GENERATION_FAILED", "Failed to generate discount code");
  }

  /**
   * Aggregates and returns admin analytics counters.
   *
   * @returns Stats payload with item/revenue/discount counters.
   */
  async getStats(): Promise<AdminStatsResponse> {
    const [itemsPurchasedCount, revenueTotals, discountCodesIssued, discountCodesUsed] =
      await Promise.all([
        orderRepository.sumItemsPurchased(),
        orderRepository.revenueTotals(),
        discountRepository.countIssued(),
        discountRepository.countUsed()
      ]);

    return {
      itemsPurchasedCount,
      grossRevenueCents: revenueTotals.grossRevenueCents,
      discountGivenCents: revenueTotals.discountGivenCents,
      netRevenueCents: revenueTotals.netRevenueCents,
      discountCodesIssued,
      discountCodesUsed
    };
  }
}
