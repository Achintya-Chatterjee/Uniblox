import { existsSync } from "node:fs";
import path from "node:path";

import dotenv from "dotenv";

const envPaths = [path.resolve(process.cwd(), ".env"), path.resolve(process.cwd(), "../../.env")];

for (const envPath of envPaths) {
  if (existsSync(envPath)) {
    dotenv.config({ path: envPath, override: false });
  }
}

/**
 * Runtime configuration used across API modules.
 */
export const config = {
  port: Number(process.env.PORT ?? 4000),
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
  discountCodePrefix: "RW",
  discountCodeLength: 7
};
