import { mkdir, rm, writeFile } from "node:fs/promises";
import { products } from "../prisma/seed/catalog";
import { productImageFiles } from "../src/lib/product-images";
import { slugify } from "../src/lib/search-text";
import { art, shades } from "./product-art";

const viewBox = { full: "0 0 120 140", detail: "24 44 72 84" };

await rm("public/products", { recursive: true, force: true });
await mkdir("public/products", { recursive: true });

let count = 0;
for (const product of products) {
  const slug = slugify(product.name);
  const drawing = art[slug];
  if (!drawing) throw new Error(`Rəsm yoxdur: ${slug}`);

  const colors = [...new Set(product.variants.map((v) => v.color?.[0]))];
  for (const color of colors) {
    const shade = shades[color ?? "Göy"];
    if (!shade) throw new Error(`Çalar yoxdur: ${color}`);
    const body = typeof drawing === "string" ? drawing : drawing(shade);
    for (const { url, view } of productImageFiles(slug, product.name, color)) {
      await writeFile(`public${url}`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox[view]}" width="960" height="1120">${body}</svg>\n`);
      count++;
    }
  }
}
console.log(`${count} rəsm yaradıldı: public/products`);
