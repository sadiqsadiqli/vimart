import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { products } from "../prisma/seed/catalog";
import { buildHref, countActiveFilters, parseFilters } from "../src/features/catalog/filters";
import { sizeGroupName, variantForColor } from "../src/features/catalog/variants";
import { productImageFiles } from "../src/lib/product-images";
import { summarizeVariants } from "../src/lib/product-summary";
import { slugify } from "../src/lib/search-text";
import { toJsonLd } from "../src/lib/text";

test("filtrlər: yanlış dəyərlər nəzərə alınmır", () => {
  const f = parseFilters({ min: "abc", max: "-5", brend: "<x>", reytinq: "3", sirala: "drop", sehife: "0", stok: "x" });
  assert.deepEqual(f, { min: undefined, max: undefined, brands: [], inStock: false, discount: false, rating: undefined, sort: undefined, page: 1 });
});

test("filtrlər: boş sahə 0 sayılmır, tərs aralıq düzəldilir", () => {
  assert.equal(parseFilters({ min: "" }).min, undefined);
  const f = parseFilters({ min: "100", max: "20" });
  assert.deepEqual([f.min, f.max], [20, 100]);
});

test("filtrlər ünvana yazılıb eyni oxunur", () => {
  const href = buildHref("/kataloq", { min: 5, brands: ["ilme", "balaca"], inStock: true, rating: 4.5, sort: "ucuz", page: 2 }, "çay");
  const params = new URL(href, "http://x").searchParams;
  const f = parseFilters({ ...Object.fromEntries(params), brend: params.getAll("brend") });
  assert.deepEqual(f, { min: 5, max: undefined, brands: ["ilme", "balaca"], inStock: true, discount: false, rating: 4.5, sort: "ucuz", page: 2 });
  assert.equal(countActiveFilters(f), 5);
  assert.equal(buildHref("/kataloq", {}), "/kataloq");
});

test("summarizeVariants ən ucuz variantı götürür", () => {
  const cheap = { price: 100, compareAtPrice: null, stock: 0 };
  const dear = { price: 200, compareAtPrice: 300, stock: 3 };
  assert.deepEqual(summarizeVariants([dear, cheap]), { minPrice: 100, hasDiscount: false, inStock: true });
  assert.deepEqual(summarizeVariants([]), { minPrice: 0, hasDiscount: false, inStock: false });
});

test("rəng dəyişəndə bitmiş ölçü seçilmir", () => {
  const v = (id: string, color: string, size: string, stock: number) => ({ id, color, size, weightGrams: null, stock });
  const all = [v("1", "Qara", "128 GB", 1), v("2", "Qara", "256 GB", 1), v("3", "Göy", "128 GB", 1), v("4", "Göy", "256 GB", 0)];
  assert.equal(variantForColor(all, "Göy", all[0]!).id, "3");
  assert.equal(variantForColor(all, "Göy", all[1]!).id, "3");
  assert.equal(sizeGroupName(all), "Yaddaş");
});

test("hər demo məhsulunun şəkil faylları var", () => {
  for (const product of products) {
    for (const variant of product.variants) {
      for (const { url } of productImageFiles(slugify(product.name), product.name, variant.color?.[0])) assert.ok(existsSync(`public${url}`), url);
    }
  }
});

test("toJsonLd script teqini bağlamağa imkan vermir", () => {
  assert.ok(!toJsonLd({ a: "</script>" }).includes("</script>"));
});
