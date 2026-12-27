import { slugify } from "./search-text";

export type ProductImageFile = { url: string; alt: string; view: "full" | "detail" };

/** Demo rəsmlərinin fayl adları. Həm generator, həm də seed eyni qaydadan istifadə edir. */
export function productImageFiles(slug: string, name: string, color?: string): ProductImageFile[] {
  const base = `/products/${slug}${color ? `-${slugify(color)}` : ""}`;
  const alt = color ? `${name}, ${color.toLocaleLowerCase("az")}` : name;
  return [
    { url: `${base}.svg`, alt, view: "full" },
    { url: `${base}-yaxin.svg`, alt: `${alt}, yaxından`, view: "detail" },
  ];
}
