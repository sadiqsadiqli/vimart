import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";
import { productImageFiles } from "../../src/lib/product-images";
import { summarizeVariants } from "../../src/lib/product-summary";
import { normalizeSearch, slugify } from "../../src/lib/search-text";
import { categories, products } from "./catalog";
import { regions } from "./regions";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

/** Təkrar işə salmaq təhlükəsizdir: mövcud sətirlər yenilənir, stok sıfırlanmır. */
async function main() {
  await seedRegions();
  await seedDeliveryRates();
  await seedUsers();
  const categoryIds = await seedCategories();
  await seedProducts(categoryIds);
  await seedReviews();

  console.log("Demo məlumatları hazırdır:", {
    region: await db.region.count(),
    kateqoriya: await db.category.count(),
    mehsul: await db.product.count(),
    variant: await db.productVariant.count(),
  });
}

async function seedRegions() {
  for (const [sortOrder, { children = [], ...data }] of regions.entries()) {
    const slug = slugify(data.name);
    const parent = await db.region.upsert({
      where: { slug },
      create: { ...data, slug, sortOrder },
      update: { ...data, sortOrder },
    });
    for (const [childOrder, name] of children.entries()) {
      const childSlug = `${slug}-${slugify(name)}`;
      const child = { name, type: "CITY_DISTRICT" as const, zone: data.zone, parentId: parent.id, sortOrder: childOrder };
      await db.region.upsert({ where: { slug: childSlug }, create: { ...child, slug: childSlug }, update: child });
    }
  }
}

async function seedDeliveryRates() {
  // Nümunə tariflər. Ekspress yalnız Bakıdadır.
  const rates = [
    { zone: "BAKU", method: "STANDARD", price: 300, freeFrom: 5000, minHours: 24, maxHours: 48 },
    { zone: "BAKU", method: "EXPRESS", price: 700, freeFrom: null, minHours: 2, maxHours: 4 },
    { zone: "NAKHCHIVAN", method: "STANDARD", price: 900, freeFrom: 15000, minHours: 72, maxHours: 144 },
    { zone: "REGIONS", method: "STANDARD", price: 600, freeFrom: 10000, minHours: 48, maxHours: 96 },
  ] as const;
  for (const rate of rates) {
    const { zone, method } = rate;
    await db.deliveryRate.upsert({ where: { zone_method: { zone, method } }, create: rate, update: rate });
  }
}

async function seedUsers() {
  const users = [
    { email: "admin@vimart.example", name: "Demo Admin", role: "ADMIN" },
    { email: "menecer@vimart.example", name: "Demo Menecer", role: "MANAGER" },
    { email: "kuryer@vimart.example", name: "Demo Kuryer", role: "COURIER" },
    { email: "musteri1@vimart.example", name: "Demo Müştəri 1", role: "CUSTOMER" },
    { email: "musteri2@vimart.example", name: "Demo Müştəri 2", role: "CUSTOMER" },
  ] as const;
  for (const user of users) {
    await db.user.upsert({ where: { email: user.email }, create: user, update: user });
  }
}

async function seedCategories() {
  const ids = new Map<string, string>();
  const save = async (name: string, sortOrder: number, extra: { icon?: string; parentId?: string }) => {
    const slug = slugify(name);
    const data = { name, sortOrder, ...extra };
    const row = await db.category.upsert({ where: { slug }, create: { ...data, slug }, update: data });
    ids.set(name, row.id);
    return row.id;
  };
  for (const [order, [name, { icon, children }]] of Object.entries(categories).entries()) {
    const parentId = await save(name, order, { icon });
    for (const [childOrder, child] of children.entries()) await save(child, childOrder, { parentId });
  }
  return ids;
}

async function seedProducts(categoryIds: Map<string, string>) {
  for (const [index, item] of products.entries()) {
    const categoryId = categoryIds.get(item.category);
    if (!categoryId) throw new Error(`Kateqoriya tapılmadı: ${item.category}`);

    const brandSlug = slugify(item.brand);
    const brand = await db.brand.upsert({
      where: { slug: brandSlug },
      create: { slug: brandSlug, name: item.brand },
      update: { name: item.brand },
    });

    const slug = slugify(item.name);
    const data = {
      name: item.name,
      description: item.description,
      categoryId,
      brandId: brand.id,
      status: "ACTIVE" as const,
      specs: Object.entries(item.specs).map(([label, value]) => ({ label, value })),
      searchText: normalizeSearch(`${item.name} ${item.brand} ${item.category} ${item.keywords ?? ""}`),
      soldCount: item.sold ?? 0,
    };

    await db.$transaction(async (tx) => {
      const product = await tx.product.upsert({ where: { slug }, create: { ...data, slug }, update: data });

      for (const [position, { was, stock, color, ...rest }] of item.variants.entries()) {
        const sku = `VM-${String(index + 1).padStart(3, "0")}-${String(position + 1).padStart(2, "0")}`;
        const variant = { ...rest, color: color?.[0], colorHex: color?.[1], compareAtPrice: was ?? null, position };
        if (await tx.productVariant.findUnique({ where: { sku }, select: { id: true } })) {
          await tx.productVariant.update({ where: { sku }, data: variant });
          continue;
        }
        await tx.productVariant.create({
          data: {
            ...variant,
            sku,
            stock,
            productId: product.id,
            stockMovements: stock > 0
              ? { create: { type: "RESTOCK", quantity: stock, stockAfter: stock, note: "İlkin demo qalığı" } }
              : undefined,
          },
        });
      }

      // Siyahı səhifələri üçün hesablanmış sahələr
      const variants = await tx.productVariant.findMany({ where: { productId: product.id, isActive: true } });
      await tx.product.update({
        where: { id: product.id },
        data: summarizeVariants(variants),
      });

      // Şəkil rəngin ilk variantına bağlanır, eyni rəngli digər ölçülər də onu göstərir
      const firstOfColor = [...variants]
        .sort((a, b) => a.position - b.position)
        .filter((v, i, all) => all.findIndex((other) => other.color === v.color) === i);
      await tx.productImage.deleteMany({ where: { productId: product.id } });
      await tx.productImage.createMany({
        data: firstOfColor
          .flatMap((v) => productImageFiles(slug, item.name, v.color ?? undefined).map(({ url, alt }) => ({ url, alt, variantId: v.color ? v.id : null })))
          .map((image, position) => ({ ...image, productId: product.id, position })),
      });
    });
  }
}

/** Reytinq filtrini yoxlamaq üçün nümunə rəylər. Mətn nümunə olduğunu açıq yazır. */
async function seedReviews() {
  const users = await db.user.findMany({ where: { role: "CUSTOMER", email: { endsWith: "@vimart.example" } }, orderBy: { email: "asc" } });
  const items = await db.product.findMany({ orderBy: { slug: "asc" }, select: { id: true } });

  for (const [p, { id: productId }] of items.entries()) {
    for (const [u, { id: userId }] of users.entries()) {
      await db.review.upsert({
        where: { productId_userId: { productId, userId } },
        create: { productId, userId, rating: 3 + ((p + u) % 3), comment: "Nümunə rəy (demo məlumatı).", status: "APPROVED" },
        update: {},
      });
    }
    const { _avg, _count } = await db.review.aggregate({
      where: { productId, status: "APPROVED" }, _avg: { rating: true }, _count: true,
    });
    await db.product.update({ where: { id: productId }, data: { ratingAvg: (_avg.rating ?? 0).toFixed(2), ratingCount: _count } });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
