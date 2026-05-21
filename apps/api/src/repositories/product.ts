import type { Product } from "@prisma/client";

import { prisma, type DbClient } from "../lib/prisma";

/**
 * Data-access layer for product reads.
 */
export class ProductRepository {
  /**
   * Lists active products in deterministic creation order.
   *
   * @param db Prisma or transactional DB client.
   * @returns Active products.
   */
  async listActive(db: DbClient = prisma): Promise<Product[]> {
    return db.product.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" }
    });
  }

  /**
   * Fetches an active product by id.
   *
   * @param productId Product identifier.
   * @param db Prisma or transactional DB client.
   * @returns Active product when found, otherwise `null`.
   */
  async findActiveById(productId: string, db: DbClient = prisma): Promise<Product | null> {
    return db.product.findFirst({
      where: {
        id: productId,
        isActive: true
      }
    });
  }
}
