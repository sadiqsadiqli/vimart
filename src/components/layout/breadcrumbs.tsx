import Link from "next/link";
import { site } from "@/config/site";
import { toJsonLd } from "@/lib/text";

export type Crumb = { name: string; href: string };

/** Sonuncu element hazırkı səhifədir. BreadcrumbList işarələməsi də burada verilir. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all = [{ name: "Ana səhifə", href: "/" }, ...items];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: `${site.url}${item.href}` })),
  };
  return (
    <nav aria-label="Yerləşmə">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }} />
      <ol className="flex flex-wrap gap-x-2 text-sm text-muted-foreground">
        {all.map((item, i) => (
          <li key={item.href} className="flex items-center gap-x-2">
            {i > 0 && <span aria-hidden>/</span>}
            {i === all.length - 1 ? (
              <span aria-current="page" className="py-1.5">{item.name}</span>
            ) : (
              <Link href={item.href} className="py-1.5 hover:text-foreground hover:underline">{item.name}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
