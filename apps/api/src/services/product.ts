import type { ProductDto } from "@uniblox/shared";

import { ProductRepository } from "../repositories/product";

const productRepository = new ProductRepository();

/**
 * Product use-cases exposed to controllers.
 */
export class ProductService {
  /**
   * Lists active products as API DTOs.
   *
   * @returns Product DTO list.
   */
  async listProducts(): Promise<ProductDto[]> {
    const products = await productRepository.listActive();

    return products.map((product) => ({
      id: product.id,
      sku: product.sku,
      name: product.name,
      unitPriceCents: product.unitPriceCents
    }));
  }
}
