import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed/index.ts" },
  datasource: {
    // Miqrasiya üçün birbaşa qoşulma (Neon-da DIRECT_URL), yoxdursa adi ünvan.
    // `prisma generate` bazasız da işləsin deyə env() əvəzinə process.env oxunur.
    url: process.env.DIRECT_URL || process.env.DATABASE_URL || "",
  },
});
