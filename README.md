# VIMART

**Axtardığın hər şey burada.** Azərbaycan bazarı üçün düşünülmüş onlayn hipermarket.

> **Bu, portfolio demosudur.** Məhsullar, brendlər və rəylər uydurmadır, sifariş və ödəniş real deyil.
>
> *Portfolio demo of an Azerbaijani online hypermarket: Next.js, TypeScript, Prisma, PostgreSQL. No real products, orders or payments.*

## Vəziyyət

- [x] **Mərhələ 1:** arxitektura, verilənlər bazası, demo məlumatları
- [x] **Mərhələ 2:** dizayn sistemi, header, footer, hero
- [x] **Mərhələ 3:** kataloq, filtrlər, axtarış, məhsul səhifəsi
- [ ] **Mərhələ 4:** səbət, sifariş, demo ödəniş və webhook
- [ ] **Mərhələ 5:** admin panel, stok, sifariş statusları

## Texnologiyalar

Next.js (App Router), TypeScript, Tailwind CSS, Shadcn/UI, PostgreSQL, Prisma, Zod.

## İşə salmaq

Node.js 22.12+ və Docker lazımdır.

```bash
npm install
cp .env.example .env
docker compose up -d --wait
npm run setup      # client, cədvəllər və demo məlumatları
npm run dev        # http://localhost:3000
```

| Əmr | Nə edir |
| --- | --- |
| `npm test` | Vahid testləri |
| `npm run typecheck` | TypeScript yoxlaması |
| `npm run images` | `scripts/product-art.ts`-dən məhsul rəsmlərini yenidən yaradır |
| `npm run db:studio` | Bazaya brauzerdən baxış |
| `npm run db:seed` | Demo məlumatlarını yeniləyir (təkrar işə salmaq olar) |

## Pulsuz yerləşdirmə (Vercel + Neon)

1. [Neon](https://neon.tech)-da baza yaradın.
2. `.env`-də `DATABASE_URL` (pooler) və `DIRECT_URL` (birbaşa) yazıb `npm run setup` işlədin.
3. Repozitoriyanı Vercel-ə qoşun, `DATABASE_URL` və `NEXT_PUBLIC_SITE_URL` əlavə edin.

Arxitektura və qərarların səbəbləri: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

---

[Sadiq Sadiqli](https://sadigsadigli.com) tərəfindən hazırlanıb
