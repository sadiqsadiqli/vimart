# VIMART

**Axtardığın hər şey burada.** Azərbaycan bazarı üçün düşünülmüş onlayn hipermarket.

> **Bu, portfolio demosudur.** Məhsullar, brendlər və rəylər uydurmadır, sifariş və ödəniş real deyil.
>
> *Portfolio demo of an Azerbaijani online hypermarket: Next.js, TypeScript, Prisma, PostgreSQL. No real products, orders or payments.*

## Vəziyyət

- [x] **Mərhələ 1:** arxitektura, verilənlər bazası, demo məlumatları
- [x] **Mərhələ 2:** dizayn sistemi, header, footer, hero
- [x] **Mərhələ 3:** kataloq, filtrlər, axtarış, məhsul səhifəsi
- [x] **Mərhələ 4:** səbət, sifariş, demo ödəniş və webhook
- [ ] **Mərhələ 5:** admin panel, stok, sifariş statusları

## Texnologiyalar

Next.js (App Router), TypeScript, Tailwind CSS, Shadcn/UI, PostgreSQL, Prisma, Auth.js, Zustand, Zod.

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
| `npm run test:db` | Sifariş, ödəniş və giriş testləri (baza işləməlidir) |
| `npm run typecheck` | TypeScript yoxlaması |
| `npm run images` | `scripts/product-art.ts`-dən məhsul rəsmlərini yenidən yaradır |
| `npm run db:studio` | Bazaya brauzerdən baxış |
| `npm run db:seed` | Demo məlumatlarını yeniləyir (təkrar işə salmaq olar) |

## Pulsuz yerləşdirmə (Vercel + Neon)

1. Vercel-də **Add New → Project** ilə bu repozitoriyanı seçin.
2. Layihənin **Storage** bölməsində Neon (pulsuz plan) bazası yaradıb qoşun. `DATABASE_URL` özü əlavə olunur.
3. Yenidən deploy edin. Cədvəllər və demo məlumatları `vercel-build` əmri ilə avtomatik yaranır.

`AUTH_SECRET` verilməsə, Vercel-də baza ünvanından törədilir. Real layihədə onu ayrıca təyin edin (`openssl rand -base64 32`).

## Demonu sınamaq

- **Giriş:** istənilən mobil nömrə, məsələn `050 000 00 01`. SMS getmir, kod ekranda görünür.
- **Ödəniş:** demo səhifəsində təsdiqləyin və ya rədd edin. Kart məlumatı istənilmir.
- Real ad, nömrə və ünvan yazmayın.

Arxitektura və qərarların səbəbləri: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

---

[Sadiq Sadiqli](https://sadigsadigli.com) tərəfindən hazırlanıb
