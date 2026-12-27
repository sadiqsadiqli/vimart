import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed/index.ts" },
  datasource: {
    // Miqrasiya üçün birbaşa (pooler-siz) qoşulma, yoxdursa adi ünvan.
    // DATABASE_URL_UNPOOLED adını Vercel-in Neon inteqrasiyası özü verir.
    // `prisma generate` bazasız da işləsin deyə env() əvəzinə process.env oxunur.
    url: process.env.DIRECT_URL || process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || "",
  },
});
