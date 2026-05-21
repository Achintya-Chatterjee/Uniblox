import { Prisma } from "@prisma/client";

import { prisma, type DbClient } from "../lib/prisma";

export type CartWithItems = Prisma.CartGetPayload<{
  include: {
    items: {
      include: {
        product: true;
      };
    };
  };
}>;

/**
 * Data-access layer for cart and cart-item persistence.
 */
export class CartRepository {
  /**
   * Creates a new OPEN cart.
   *
   * @param db Prisma or transactional DB client.
   * @returns Newly created cart.
   */
  async createOpenCart(db: DbClient = prisma) {
    return db.cart.create({
      data: {
        status: "OPEN"
      }
    });
  }

  /**
   * Finds cart by id without item expansion.
   *
   * @param cartId Cart identifier.
   * @param db Prisma or transactional DB client.
   * @returns Cart when found, otherwise `null`.
   */
  async findById(cartId: string, db: DbClient = prisma) {
    return db.cart.findUnique({ where: { id: cartId } });
  }

  /**
   * Finds cart by id and expands items with product snapshots.
   *
   * @param cartId Cart identifier.
   * @param db Prisma or transactional DB client.
   * @returns Cart with items when found, otherwise `null`.
   */
  async getByIdWithItems(cartId: string, db: DbClient = prisma): Promise<CartWithItems | null> {
    return db.cart.findUnique({
      where: { id: cartId },
      include: {
        items: {
          include: {
            product: true
          },
          orderBy: {
            createdAt: "asc"
          }
        }
      }
    });
  }

  /**
   * Adds new cart item or increments quantity for an existing item line.
   *
   * @param input Cart item write payload.
   * @param db Prisma or transactional DB client.
   * @returns Upserted cart item row.
   */
  async addOrIncrementItem(
    input: {
      cartId: string;
      productId: string;
      quantity: number;
      unitPriceSnapshotCents: number;
    },
    db: DbClient = prisma
  ) {
    return db.cartItem.upsert({
      where: {
        cartId_productId: {
          cartId: input.cartId,
          productId: input.productId
        }
      },
      update: {
        quantity: {
          increment: input.quantity
        }
      },
      create: {
        cartId: input.cartId,
        productId: input.productId,
        quantity: input.quantity,
        unitPriceSnapshotCents: input.unitPriceSnapshotCents
      }
    });
  }

  /**
   * Marks cart status as CHECKED_OUT.
   *
   * @param cartId Cart identifier.
   * @param db Prisma or transactional DB client.
   * @returns Updated cart row.
   */
  async markCheckedOut(cartId: string, db: DbClient = prisma) {
    return db.cart.update({
      where: { id: cartId },
      data: {
        status: "CHECKED_OUT"
      }
    });
  }
}
