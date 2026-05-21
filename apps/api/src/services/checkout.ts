import type { CheckoutRequest, CheckoutResponse } from "@uniblox/shared";

import { AppError } from "../lib/errors";
import { calculateDiscount, calculateSubtotal } from "../lib/money";
import { isOrderEligibleForReward } from "../lib/reward";
import { prisma } from "../lib/prisma";
import { CartRepository } from "../repositories/cart";
import { DiscountRepository } from "../repositories/discount";
import { OrderRepository } from "../repositories/order";

const cartRepository = new CartRepository();
const orderRepository = new OrderRepository();
const discountRepository = new DiscountRepository();

/**
 * Checkout use-cases exposed to controllers.
 */
export class CheckoutService {
  /**
   * Places an order from a cart, optionally applying a valid discount code.
   *
   * @param input Checkout request payload.
   * @returns Checkout response with totals and reward eligibility.
   * @throws {AppError} For invalid cart state or discount validation failures.
   */
  async checkout(input: CheckoutRequest): Promise<CheckoutResponse> {
    const normalizedCode = input.discountCode?.trim().toUpperCase();

    // Keep order creation, cart status update, and discount consumption atomic.
    const order = await prisma.$transaction(async (tx) => {
      const cart = await cartRepository.getByIdWithItems(input.cartId, tx);

      if (!cart) {
        throw new AppError(404, "CART_NOT_FOUND", "Cart not found");
      }

      if (cart.status !== "OPEN") {
        throw new AppError(409, "CART_ALREADY_CHECKED_OUT", "Cart has already been checked out");
      }

      if (cart.items.length === 0) {
        throw new AppError(400, "EMPTY_CART", "Cannot checkout an empty cart");
      }

      const subtotalCents = calculateSubtotal(cart.items);
      let discountCents = 0;
      let appliedDiscountCode: string | undefined;

      if (normalizedCode) {
        const discountCode = await discountRepository.findByCode(normalizedCode, tx);

        if (!discountCode || discountCode.status !== "ACTIVE" || discountCode.usedByOrderId !== null) {
          throw new AppError(400, "INVALID_DISCOUNT_CODE", "Discount code is invalid or unavailable");
        }

        if (discountCode.expiresAt && discountCode.expiresAt.getTime() < Date.now()) {
          throw new AppError(400, "INVALID_DISCOUNT_CODE", "Discount code has expired");
        }

        discountCents = calculateDiscount(subtotalCents, discountCode.percentOff);
        appliedDiscountCode = discountCode.code;
      }

      const createdOrder = await orderRepository.createFromCart(
        {
          cart,
          customerEmail: input.customerEmail,
          subtotalCents,
          discountCents,
          totalCents: subtotalCents - discountCents,
          appliedDiscountCode
        },
        tx
      );

      if (normalizedCode) {
        // Guarded consume prevents the same code being used twice in concurrent checkouts.
        const consumed = await discountRepository.consumeCode(normalizedCode, createdOrder.id, tx);

        if (!consumed) {
          throw new AppError(409, "DISCOUNT_ALREADY_USED", "Discount code has already been used");
        }
      }

      await cartRepository.markCheckedOut(cart.id, tx);
      return createdOrder;
    });

    const policy = await discountRepository.getPolicy();

    return {
      orderId: order.publicId,
      sequenceNumber: order.id,
      subtotalCents: order.subtotalCents,
      discountCents: order.discountCents,
      totalCents: order.totalCents,
      appliedDiscountCode: order.appliedDiscountCode ?? undefined,
      rewardCouponEligible: isOrderEligibleForReward(
        order.id,
        policy?.nthOrder ?? 0,
        policy?.isActive ?? false
      )
    };
  }
}
