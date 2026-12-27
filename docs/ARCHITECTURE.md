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
├── public/products/             # demo məhsul şəkilləri (npm run images)
├── src/
│   ├── app/
│   │   ├── (shop)/              # mağaza: header və footer olan səhifələr
│   │   │   ├── page.tsx                  # ana səhifə
│   │   │   ├── kateqoriya/[slug]/        # kataloq və filtrlər
│   │   │   ├── kataloq/                  # bütün məhsullar və endirimlər
│   │   │   ├── mehsul/[slug]/            # məhsul səhifəsi
│   │   │   ├── axtaris/                  # axtarış nəticələri
│   │   │   ├── sebet/                    #
│   │   │   ├── sifaris/                  # rəsmiləşdirmə və izləmə
│   │   │   └── hesab/                    # profil, ünvanlar, sifarişlər
│   │   ├── (shop)/giris/        # telefon + OTP
│   │   ├── admin/               # (M5) admin və menecer
│   │   ├── kuryer/              # (M5) kuryerin sifarişləri
│   │   └── api/
│   │       ├── health/
│   │       ├── search/                   # axtarış təklifləri
│   │       ├── auth/                     # Auth.js
│   │       └── payments/webhook/[provider]/  # ödəniş bildirişləri
│   ├── components/
│   │   ├── ui/                  # Shadcn/UI
│   │   ├── layout/              # header, footer, menyu, müəllif qeydi
│   │   ├── home/                # hero və ana səhifə blokları
│   │   ├── catalog/             # filtrlər, sıralama, siyahı
│   │   └── product/             # kart, qiymət etiketi, qalereya
│   ├── config/site.ts           # ad, sloqan, müəllif
│   ├── features/                # hər sahənin öz sorğu və qaydaları (catalog hazırdır)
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
- **CSRF:** dəyişikliklər Server Action-larla (Origin yoxlaması) və `SameSite` cookie ilə gedir.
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

## Kataloq və axtarış

- **Filtrlər ünvandadır** (`?min=5&brend=ilme&stok=1`). Link paylaşmaq və "geri" düyməsi işləyir, yanlış dəyərlər Zod ilə atılır.
- **Axtarış** `src/features/catalog/search.ts` faylındadır. Mətn normallaşdırılır (`şəkərsiz` → `sekersiz`), sonra hər söz üçün hərfi uyğunluq və ya `pg_trgm` oxşarlığı yoxlanır. "sokalad" yazan "Fındıqlı şokolad" tapır.
- **Meilisearch-ə keçid:** yalnız `searchProductIds()` əvəzlənir, o, uyğunluq sırası ilə məhsul id-ləri qaytarır.
- **Hesablanmış sahələr** (`minPrice`, `hasDiscount`, `inStock`) `summarizeVariants()` ilə yenilənir.
- **SEO:** hər səhifədə canonical, `Product` və `BreadcrumbList` işarələməsi, `sitemap.xml`. Demo olduğu üçün sayt `noindex`-dir və nümunə rəylər `aggregateRating` kimi verilmir.

## Səbət və sifariş

- **Səbət** bazadadır. Qonağınkı `httpOnly` cookie-dəki tokenə, daxil olmuş istifadəçininki hesabına bağlıdır. Girişdə ikisi birləşir. Zustand yalnız header-dəki say və bildiriş üçündür.
- **Sifariş** bir tranzaksiyadır (`src/features/orders/service.ts`): səbət boşalır, stok şərtli azalır, sifariş və stok hərəkəti yazılır. Biri alınmasa, heç biri yazılmır.
- Son məhsulu eyni anda bir alıcı ala bilir, iki dəfə basılan düymə bir sifariş yaradır, müştərinin gördüyü məbləğ dəyişibsə, sifariş yaradılmır.
- Onlayn ödəniş 30 dəqiqə gözlənilir, sonra sifariş ləğv olunur və stok qayıdır.

## Ödəniş

```mermaid
sequenceDiagram
  Müştəri->>VIMART: Sifarişi təsdiqlə
  VIMART->>Şlüz: createSession
  Şlüz-->>Müştəri: ödəniş səhifəsi
  Şlüz->>VIMART: POST /api/payments/webhook/[provider] (imzalı)
  VIMART->>VIMART: imza, təkrar, məbləğ yoxlaması
  Müştəri->>VIMART: /sifaris/[token]
```

Yeni bank qoşmaq: `PaymentGateway` interfeysi ilə adapter yazın (`src/features/payments/types.ts`) və `registry.ts`-də qeyd edin. Sifariş və webhook kodu dəyişmir.

## Giriş

Telefon + 6 rəqəmli kod (Auth.js Credentials). Kod 5 dəqiqə, 5 cəhd və bir istifadə üçündür, bazada yalnız HMAC heşi saxlanılır. Demoda kod ekranda göründüyü üçün işçi rolları bu yolla daxil ola bilmir. Real SMS üçün `src/features/auth/sms.ts` dəyişdirilir.
