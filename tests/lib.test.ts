import assert from "node:assert/strict";
import { test } from "node:test";
import { products, categories } from "../prisma/seed/catalog";
import { regions } from "../prisma/seed/regions";
import { discountPercent, formatAzn } from "../src/lib/money";
import { normalizeSearch } from "../src/lib/search-text";

test("formatAzn qəpiyi manata çevirir", () => {
  assert.equal(formatAzn(5), "0,05\u00a0₼");
  assert.equal(formatAzn(129900), "1\u00a0299,00\u00a0₼");
  assert.throws(() => formatAzn(12.5), RangeError);
});

test("discountPercent", () => {
  assert.equal(discountPercent(750, 1000), 25);
  assert.equal(discountPercent(1000, null), 0);
  assert.equal(discountPercent(1000, 900), 0);
});

test("normalizeSearch Azərbaycan hərflərini sadələşdirir", () => {
  assert.equal(normalizeSearch("Şəkərsiz ŞİRƏ"), "sekersiz sire");
  assert.equal(normalizeSearch("IŞIQ, çırağı!"), "isiq ciragi");
  assert.equal(normalizeSearch("öküz ğ ü"), "okuz g u");
});

test("region siyahısı təkrarsız və tamdır", () => {
  const names = regions.map((r) => r.name);
  assert.equal(new Set(names).size, names.length);
  assert.equal(names.length, 75);
  assert.equal(regions.filter((r) => r.zone === "NAKHCHIVAN").length, 8);
});

test("demo kataloqu düzgündür", () => {
  const known = new Set(Object.values(categories).flatMap((c) => c.children));
  for (const p of products) {
    assert.ok(known.has(p.category), p.category);
    for (const v of p.variants) assert.ok(v.was === undefined || v.was > v.price, p.name);
  }
});
