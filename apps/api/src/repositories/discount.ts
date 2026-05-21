import { prisma, type DbClient } from "../lib/prisma";

/**
 * Data-access layer for discount policy and discount code records.
 */
export class DiscountRepository {
  /**
   * Fetches the singleton discount policy row.
   *
   * @param db Prisma or transactional DB client.
   * @returns Discount policy when available, otherwise `null`.
   */
  async getPolicy(db: DbClient = prisma) {
    return db.discountPolicy.findUnique({
      where: {
        id: "default"
      }
    });
  }

  /**
   * Finds a discount code by string code.
   *
   * @param code Discount code.
   * @param db Prisma or transactional DB client.
   * @returns Discount record when found, otherwise `null`.
   */
  async findByCode(code: string, db: DbClient = prisma) {
    return db.discountCode.findUnique({ where: { code } });
  }

  /**
   * Consumes a discount code in a race-safe guarded update.
   *
   * @param code Discount code.
   * @param usedByOrderId Numeric order sequence id.
   * @param db Prisma or transactional DB client.
   * @returns True when exactly one row was consumed.
   */
  async consumeCode(code: string, usedByOrderId: number, db: DbClient = prisma): Promise<boolean> {
    const result = await db.discountCode.updateMany({
      where: {
        code,
        status: "ACTIVE",
        usedByOrderId: null
      },
      data: {
        status: "USED",
        usedByOrderId
      }
    });

    return result.count === 1;
  }

  /**
   * Finds reward code already generated for an order.
   *
   * @param orderId Numeric order sequence id.
   * @param db Prisma or transactional DB client.
   * @returns Discount record when found, otherwise `null`.
   */
  async findByGeneratedOrderId(orderId: number, db: DbClient = prisma) {
    return db.discountCode.findUnique({
      where: {
        generatedFromOrderId: orderId
      }
    });
  }

  /**
   * Creates a new reward discount code linked to an order.
   *
   * @param input Discount creation payload.
   * @param db Prisma or transactional DB client.
   * @returns Created discount row.
   */
  async createForOrder(
    input: {
      code: string;
      percentOff: number;
      generatedFromOrderId: number;
      expiresAt?: Date;
    },
    db: DbClient = prisma
  ) {
    return db.discountCode.create({
      data: {
        code: input.code,
        percentOff: input.percentOff,
        generatedFromOrderId: input.generatedFromOrderId,
        expiresAt: input.expiresAt,
        status: "ACTIVE"
      }
    });
  }

  /**
   * Counts all issued discount codes.
   *
   * @param db Prisma or transactional DB client.
   * @returns Total number of discount code rows.
   */
  async countIssued(db: DbClient = prisma): Promise<number> {
    return db.discountCode.count();
  }

  /**
   * Counts used discount codes.
   *
   * @param db Prisma or transactional DB client.
   * @returns Number of used discount codes.
   */
  async countUsed(db: DbClient = prisma): Promise<number> {
    return db.discountCode.count({
      where: {
        status: "USED"
      }
    });
  }
}
