import "dotenv/config";

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Seeds baseline products and discount policy used for local development.
 */
async function main(): Promise<void> {
  const products = [
    { sku: "SKU-TSHIRT", name: "Classic T-Shirt", unitPriceCents: 1999 },
    { sku: "SKU-SHOE", name: "Running Shoes", unitPriceCents: 5499 },
    { sku: "SKU-CAP", name: "Baseball Cap", unitPriceCents: 1499 },
    { sku: "SKU-BAG", name: "Travel Backpack", unitPriceCents: 3999 }
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { sku: product.sku },
      create: product,
      update: {
        name: product.name,
        unitPriceCents: product.unitPriceCents,
        isActive: true
      }
    });
  }

  await prisma.discountPolicy.upsert({
    where: { id: "default" },
    create: {
      id: "default",
      nthOrder: Number(process.env.DISCOUNT_NTH_ORDER ?? 3),
      rewardPercentOff: Number(process.env.DISCOUNT_PERCENT ?? 10),
      isActive: true
    },
    update: {
      nthOrder: Number(process.env.DISCOUNT_NTH_ORDER ?? 3),
      rewardPercentOff: Number(process.env.DISCOUNT_PERCENT ?? 10),
      isActive: true
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
