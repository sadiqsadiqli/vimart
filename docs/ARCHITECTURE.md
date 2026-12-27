# VIMART arxitekturası

## Qovluq strukturu

`(M2)` kimi qeydlər qovluğun hansı mərhələdə əlavə olunacağını göstərir. Qeydsizlər artıq mövcuddur.

```text
vimart/
├── .github/workflows/ci.yml     # hər push-da: miqrasiya, seed, tip yoxlaması, test, build
├── docs/ARCHITECTURE.md
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed/                    # regionlar, demo kataloq, demo istifadəçilər
├── public/products/             # (M3) demo məhsul şəkilləri
├── src/
│   ├── app/
│   │   ├── (shop)/              # mağaza: header və footer olan səhifələr
│   │   │   ├── page.tsx                  # ana səhifə
│   │   │   ├── kateqoriya/[slug]/        # (M3) kataloq və filtrlər
│   │   │   ├── mehsul/[slug]/            # (M3) məhsul səhifəsi
│   │   │   ├── axtaris/                  # (M3) hazırda yer tutucu
│   │   │   ├── sebet/                    # (M4) hazırda yer tutucu
│   │   │   ├── sifaris/                  # (M4) rəsmiləşdirmə və izləmə
│   │   │   └── hesab/                    # (M4) profil, ünvanlar, sifarişlər
│   │   ├── (auth)/giris/        # (M4) telefon + OTP
│   │   ├── admin/               # (M5) admin və menecer
│   │   ├── kuryer/              # (M5) kuryerin sifarişləri
│   │   └── api/
│   │       ├── health/
│   │       ├── auth/                     # (M4)
│   │       └── payments/webhook/[provider]/  # (M4)
│   ├── components/
│   │   ├── ui/                  # Shadcn/UI
│   │   ├── layout/              # header, footer, menyu, müəllif qeydi
│   │   ├── home/                # hero və ana səhifə blokları
│   │   └── illustrations/       # məhsulların 2D rəsmləri (SVG)
│   ├── config/site.ts           # ad, sloqan, müəllif
│   ├── features/                # (M3+) hər sahə öz sorğu, action və komponentləri ilə
│   │   ├── catalog/  cart/  checkout/  orders/  reviews/  admin/
│   │   └── payments/            # PaymentProvider interfeysi + adapterlər
│   ├── lib/                     # db, pul, axtarış mətni
│   └── generated/               # Prisma client (git-ə düşmür)
└── tests/
```

## Verilənlər bazası

```mermaid
erDiagram
  User ||--o{ Address : ""
  User ||--o| Cart : ""
  User ||--o{ Order : ""
  User ||--o{ Review : ""
  Region ||--o{ Region : "alt rayon"
  Region ||--o{ Address : ""
  Category ||--o{ Category : "alt kateqoriya"
  Category ||--o{ Product : ""
  Brand ||--o{ Product : ""
  Product ||--|{ ProductVariant : ""
  Product ||--o{ Review : ""
  Cart ||--o{ CartItem : ""
  ProductVariant ||--o{ CartItem : ""
  ProductVariant ||--o{ StockMovement : ""
  Order ||--|{ OrderItem : ""
  Order ||--o{ Payment : ""
  Order ||--o{ OrderStatusHistory : ""
  Payment ||--o{ PaymentEvent : ""
```

## Əsas qərarlar

| Mövzu | Qərar | Səbəb |
| --- | --- | --- |
| Pul | Qəpiklə tam ədəd | Onluq kəsrlərin yuvarlaqlaşdırma səhvi olmur |
| Qiymət və stok | Yalnız `ProductVariant`-da | Məlumatın tək mənbəyi var |
| Sifariş | Ad, qiymət və ünvan kopyalanır | Məhsul dəyişsə də, köhnə sifariş dəyişmir |
| Stok | `CHECK (stock >= 0)` + `StockMovement` | Eyni anda iki alış stoku mənfiyə sala bilmir |
| Təkrar sorğu | `Order.idempotencyKey`, `PaymentEvent` unikal açarı | İkiqat sifariş və ikiqat ödəniş olmur |
| Dillər | Əsas mətn az, ru/en `*Translation` cədvəllərində | Dil əlavə edəndə əsas cədvəllər dəyişmir |

## Demo üçün uyğunlaşdırmalar

Real xidmətlərin yerinə pulsuz və açarsız işləyən variantlar seçilib. Hər biri növbəti mərhələlərdə interfeys arxasında yazılacaq ki, əvəzlənməsi asan olsun.

| Tələb | Demoda | Real layihədə |
| --- | --- | --- |
| Meilisearch / Algolia | PostgreSQL `pg_trgm` + hərflərin normallaşdırılması | Meilisearch adapteri |
| SMS OTP | Kod ekranda göstərilir | SMS provayderi |
| Kapital Bank, Epoint, Payriff | `MOCK` şlüzü, imzalı webhook ilə | Həmin interfeysin bank adapteri |
| Cloudinary / S3 | `public/` + `next/image` (WebP) | Cloudinary |

## Təhlükəsizlik

- **SQL injection:** sorğular Prisma ilə parametrlidir, xam SQL yalnız `$queryRaw` şablonu ilə yazılır.
- **XSS:** React mətni özü ekranlaşdırır, istifadəçi mətni HTML kimi çıxarılmır.
- **CSRF:** dəyişikliklər Server Action-larla (Origin yoxlaması) və `SameSite` cookie ilə gedəcək (M4).
- **Kart məlumatı** bazaya heç vaxt yazılmır, OTP kodunun yalnız heşi saxlanılır.
- Təhlükəsizlik başlıqları `next.config.ts` faylındadır.

## Dizayn sistemi

Rənglər `src/app/globals.css` faylında, Shadcn/UI adları ilə saxlanılır.

| Rəng | Kod | Harada |
| --- | --- | --- |
| `primary` | `#0B2A5B` | Hero, düymələr, başlıq xətləri |
| `primary-deep` | `#071D42` | Footer, rəfin altı |
| `accent` | `#FFB020` | Yalnız endirim etiketi, hero düyməsi və loqo |
| `background` | `#FFFFFF` | Səhifə fonu |
| `muted-foreground` | `#4D5D78` | İkinci dərəcəli mətn |

- **Şrift:** Geologica. `ə` və `₼` daxil olmaqla bütün lazımi işarələr var, fayl layihənin özündən yüklənir.
- **Fərqləndirici element:** mağaza rəfi və rəf etiketi. Ağ etiket adi qiymət, sarı etiket endirimdir.
- Yeni Shadcn komponenti: `npx shadcn@latest add <ad>` (`components.json` hazırdır).
