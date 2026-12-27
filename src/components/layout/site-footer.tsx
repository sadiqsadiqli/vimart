import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/config/site";
import type { CategoryNode } from "@/lib/categories";
import { getStandardRates, zoneNames } from "@/lib/delivery";
import { formatAzn } from "@/lib/money";
import { Logo } from "./logo";

export async function SiteFooter({ categories }: { categories: CategoryNode[] }) {
  const rates = await getStandardRates();

  return (
    <footer className="on-dark bg-primary-deep text-[#d3def0]">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_0.8fr_1.4fr]">
        <div>
          <Logo className="w-fit text-white" />
          <p className="mt-3 text-lg text-white">{site.slogan}</p>
          <p className="mt-3 max-w-[34ch] text-sm">
            Bu, portfolio demosudur. Məhsullar və brendlər uydurmadır, sifariş və ödəniş real deyil.
          </p>
        </div>
        <FooterGroup title="Kateqoriyalar">
          {categories.map((category) => (
            <FooterLink key={category.id} href={`/kateqoriya/${category.slug}`}>
              {category.name}
            </FooterLink>
          ))}
        </FooterGroup>
        <FooterGroup title="Alıcı üçün">
          <FooterLink href="/hesab">Hesabım</FooterLink>
          <FooterLink href="/sebet">Səbət</FooterLink>
        </FooterGroup>
        <div>
          <h2 className="font-bold text-white">Standart çatdırılma</h2>
          <dl className="mt-3 space-y-3 text-sm">
            {rates.map((rate) => (
              <div key={rate.zone}>
                <dt className="font-semibold text-white">{zoneNames[rate.zone]}</dt>
                <dd>
                  {formatAzn(rate.price)}
                  {rate.freeFrom !== null && <>, {formatAzn(rate.freeFrom)} və yuxarı sifarişə pulsuz</>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </footer>
  );
}

function FooterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <nav aria-label={title}>
      <h2 className="font-bold text-white">{title}</h2>
      <ul className="mt-1.5">{children}</ul>
    </nav>
  );
}

function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <li>
      <Link href={href} className="inline-block py-1.5 hover:text-white hover:underline">
        {children}
      </Link>
    </li>
  );
}
