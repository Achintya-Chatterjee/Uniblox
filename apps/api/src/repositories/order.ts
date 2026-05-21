import { prisma, type DbClient } from "../lib/prisma";

import type { CartWithItems } from "./cart";

/**
 * Data-access layer for order and order-item persistence.
 */
export class OrderRepository {
  /**
   * Creates order and nested order items using cart snapshots.
   *
   * @param input Order creation payload.
   * @param db Prisma or transactional DB client.
   * @returns Newly created order with items.
   */
  async createFromCart(
    input: {
      cart: CartWithItems;
      customerEmail: string;
      subtotalCents: number;
      discountCents: number;
      totalCents: number;
      appliedDiscountCode?: string;
    },
    db: DbClient = prisma
  ) {
    return db.order.create({
      data: {
        cartId: input.cart.id,
        customerEmail: input.customerEmail,
        subtotalCents: input.subtotalCents,
        discountCents: input.discountCents,
        totalCents: input.totalCents,
        appliedDiscountCode: input.appliedDiscountCode,
        items: {
          create: input.cart.items.map((item) => ({
            productId: item.productId,
            nameSnapshot: item.product.name,
            unitPriceSnapshotCents: item.unitPriceSnapshotCents,
            quantity: item.quantity,
            lineTotalCents: item.quantity * item.unitPriceSnapshotCents
          }))
        }
      },
      include: {
        items: true
      }
    });
  }

  /**
   * Finds order by numeric sequence id.
   *
   * @param orderId Numeric order sequence id.
   * @param db Prisma or transactional DB client.
   * @returns Order with items when found, otherwise `null`.
   */
  async findById(orderId: number, db: DbClient = prisma) {
    return db.order.findUnique({
      where: { id: orderId },
      include: { items: true }
    });
  }

  /**
   * Aggregates quantity purchased across all order lines.
   *
   * @param db Prisma or transactional DB client.
   * @returns Total purchased item count.
   */
  async sumItemsPurchased(db: DbClient = prisma): Promise<number> {
    const aggregate = await db.orderItem.aggregate({
      _sum: {
        quantity: true
      }
    });

    return aggregate._sum.quantity ?? 0;
  }

  /**
   * Aggregates gross, discount, and net revenue totals from orders.
   *
   * @param db Prisma or transactional DB client.
   * @returns Revenue totals in cents.
   */
  async revenueTotals(db: DbClient = prisma) {
    const aggregate = await db.order.aggregate({
      _sum: {
        subtotalCents: true,
        discountCents: true,
        totalCents: true
      }
    });

    return {
      grossRevenueCents: aggregate._sum.subtotalCents ?? 0,
      discountGivenCents: aggregate._sum.discountCents ?? 0,
      netRevenueCents: aggregate._sum.totalCents ?? 0
    };
  }
}
