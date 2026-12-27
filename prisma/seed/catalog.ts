/** Demo kataloq. Bütün brendlər uydurmadır. Qiymətlər qəpiklədir. */

export type VariantSeed = {
  color?: [name: string, hex: string];
  size?: string;
  weightGrams?: number;
  price: number;
  was?: number;
  stock: number;
};

export type ProductSeed = {
  name: string;
  brand: string;
  category: string;
  description: string;
  specs: Record<string, string>;
  sold?: number;
  /** Axtarışda işləyən sinonimlər, müştəriyə göstərilmir */
  keywords?: string;
  variants: VariantSeed[];
};

export const categories: Record<string, { icon: string; children: string[] }> = {
  "Ərzaq": { icon: "shopping-basket", children: ["Süd məhsulları", "Çay və qəhvə", "Şirniyyat", "Quru ərzaq"] },
  "Elektronika": { icon: "smartphone", children: ["Smartfonlar", "Noutbuklar", "Qulaqlıqlar"] },
  "Məişət texnikası": { icon: "washing-machine", children: ["Mətbəx texnikası", "Təmizlik texnikası"] },
  "Geyim": { icon: "shirt", children: ["Kişi geyimi", "Qadın geyimi", "Uşaq geyimi"] },
  "Ev əşyaları": { icon: "sofa", children: ["Mətbəx ləvazimatı", "Ev tekstili"] },
  "Uşaq və oyuncaq": { icon: "blocks", children: ["Oyuncaqlar", "Məktəb ləvazimatı"] },
};

const QARA: [string, string] = ["Qara", "#111827"];
const AG: [string, string] = ["Ağ", "#F9FAFB"];
const GOY: [string, string] = ["Göy", "#1D4ED8"];
const YASIL: [string, string] = ["Yaşıl", "#15803D"];
const BEJ: [string, string] = ["Bej", "#D6C3A5"];

export const products: ProductSeed[] = [
  { name: "Kənd südü 3,2%", brand: "Yaylaq", category: "Süd məhsulları", sold: 412,
    description: "Pasterizə olunmuş inək südü.", specs: { "Yağlılıq": "3,2%", "Saxlanma": "+2...+6 °C" },
    variants: [{ size: "1 l", weightGrams: 1030, price: 265, stock: 80 }, { size: "0,5 l", weightGrams: 515, price: 150, stock: 60 }] },
  { name: "Ağ pendir", brand: "Yaylaq", category: "Süd məhsulları", sold: 188,
    description: "Duzlu suda yetişdirilmiş ağ pendir.", specs: { "Yağlılıq": "45%" },
    variants: [{ weightGrams: 400, price: 620, was: 740, stock: 35 }, { weightGrams: 800, price: 1180, stock: 20 }] },
  { name: "Qara çay, iriyarpaq", brand: "Dəmli", category: "Çay və qəhvə", sold: 530,
    description: "Samovar üçün uyğun, tünd dəm verən iriyarpaq qara çay.", specs: { "Növ": "İriyarpaq" },
    variants: [{ weightGrams: 100, price: 340, stock: 120 }, { weightGrams: 250, price: 790, was: 890, stock: 90 }, { weightGrams: 500, price: 1490, stock: 40 }] },
  { name: "Dənəvər qəhvə Arabika", brand: "Dəmli", category: "Çay və qəhvə", sold: 96,
    description: "Orta qovrulmuş 100% arabika dənələri.", specs: { "Qovrulma": "Orta" },
    variants: [{ weightGrams: 250, price: 1290, stock: 30 }, { weightGrams: 1000, price: 4490, was: 4990, stock: 12 }] },
  { name: "Fındıqlı şokolad", brand: "Şirinnaz", category: "Şirniyyat", sold: 274,
    description: "Bütöv fındıqlı südlü şokolad.", specs: { "Kakao": "32%", "Allergen": "Fındıq, süd" },
    variants: [{ weightGrams: 90, price: 310, stock: 150 }] },
  { name: "Şəkərsiz yulaf peçenyesi", brand: "Şirinnaz", category: "Şirniyyat", sold: 67,
    description: "Şəkər əlavə olunmamış yulaf peçenyesi.", specs: { "Allergen": "Qlüten" },
    variants: [{ weightGrams: 200, price: 380, stock: 0 }] },
  { name: "Uzundənli düyü", brand: "Sünbül", category: "Quru ərzaq", sold: 341,
    description: "Plov üçün uzundənli düyü.", specs: { "Dən": "Uzun" },
    variants: [{ weightGrams: 1000, price: 420, stock: 100 }, { weightGrams: 5000, price: 1950, was: 2190, stock: 25 }] },

  { name: "Smartfon Nova X5", keywords: "telefon mobil phone", brand: "Zirvə", category: "Smartfonlar", sold: 143,
    description: "6,5 düymlük AMOLED ekranlı, gün boyu enerji saxlayan smartfon.",
    specs: { "Ekran": "6,5\" AMOLED", "RAM": "8 GB", "Batareya": "5000 mAh" },
    variants: [
      { color: QARA, size: "128 GB", price: 64900, was: 74900, stock: 18 },
      { color: QARA, size: "256 GB", price: 74900, stock: 9 },
      { color: GOY, size: "128 GB", price: 64900, was: 74900, stock: 4 },
      { color: GOY, size: "256 GB", price: 74900, stock: 0 }] },
  { name: "Smartfon Nova Lite", keywords: "telefon mobil phone", brand: "Zirvə", category: "Smartfonlar", sold: 201,
    description: "Gündəlik istifadə üçün sərfəli smartfon.", specs: { "Ekran": "6,1\" IPS", "RAM": "4 GB" },
    variants: [{ color: QARA, size: "64 GB", price: 29900, stock: 40 }, { color: AG, size: "64 GB", price: 29900, stock: 22 }] },
  { name: "Noutbuk Aero 14", keywords: "laptop notebook kompüter", brand: "Zirvə", category: "Noutbuklar", sold: 38,
    description: "Yüngül metal korpuslu 14 düymlük noutbuk.", specs: { "Ekran": "14\" IPS", "RAM": "16 GB", "Çəki": "1,35 kq" },
    variants: [{ size: "512 GB", price: 159900, was: 179900, stock: 7 }, { size: "1 TB", price: 184900, stock: 3 }] },
  { name: "Simsiz qulaqlıq Səda Pro", keywords: "nauşnik bluetooth headphones", brand: "Səda", category: "Qulaqlıqlar", sold: 256,
    description: "Səs-küyü azaldan simsiz qulaqlıq.", specs: { "Bluetooth": "5.3", "İş müddəti": "28 saat (qutu ilə)" },
    variants: [{ color: QARA, price: 8900, was: 11900, stock: 45 }, { color: AG, price: 8900, was: 11900, stock: 31 }] },

  { name: "Elektrik çaydanı 1,7 l", brand: "Ocaqçı", category: "Mətbəx texnikası", sold: 175,
    description: "Avtomatik sönən paslanmayan polad çaydan.", specs: { "Güc": "2200 Vt", "Həcm": "1,7 l" },
    variants: [{ price: 4500, was: 5900, stock: 28 }] },
  { name: "Blender 800 Vt", brand: "Ocaqçı", category: "Mətbəx texnikası", sold: 82,
    description: "Şüşə qablı stasionar blender.", specs: { "Güc": "800 Vt", "Həcm": "1,5 l" },
    variants: [{ color: QARA, price: 7900, stock: 16 }, { color: AG, price: 7900, stock: 11 }] },
  { name: "Şaquli tozsoran", keywords: "pilesos", brand: "Ocaqçı", category: "Təmizlik texnikası", sold: 54,
    description: "Akkumulyatorlu, 45 dəqiqəyə qədər işləyən tozsoran.", specs: { "İş müddəti": "45 dəq", "Çəki": "2,6 kq" },
    variants: [{ price: 24900, was: 31900, stock: 8 }] },

  { name: "Pambıq köynək", keywords: "futbolka mayka", brand: "İlmə", category: "Kişi geyimi", sold: 219,
    description: "100% pambıqdan düz biçimli köynək.", specs: { "Tərkib": "100% pambıq" },
    variants: [AG, GOY].flatMap((color) => ["S", "M", "L", "XL"].map((size, i) => ({ color, size, price: 2490, was: 2990, stock: [12, 24, 18, 6][i]! }))) },
  { name: "Cins şalvar, düz biçim", keywords: "jeans", brand: "İlmə", category: "Kişi geyimi", sold: 131,
    description: "Klassik düz biçimli cins şalvar.", specs: { "Tərkib": "98% pambıq, 2% elastan" },
    variants: ["30", "32", "34", "36"].map((size, i) => ({ color: GOY, size, price: 5490, stock: [5, 14, 11, 0][i]! })) },
  { name: "Trikotaj don", keywords: "paltar", brand: "İlmə", category: "Qadın geyimi", sold: 88,
    description: "Yumşaq trikotajdan diz altı don.", specs: { "Tərkib": "70% viskoz, 30% poliamid" },
    variants: [BEJ, QARA].flatMap((color) => ["S", "M", "L"].map((size) => ({ color, size, price: 6900, was: 8900, stock: 9 }))) },
  { name: "Uşaq gödəkçəsi", keywords: "kurtka", brand: "Balaca", category: "Uşaq geyimi", sold: 47,
    description: "Su keçirməyən, kapüşonlu uşaq gödəkçəsi.", specs: { "Astar": "Flis" },
    variants: ["104", "116", "128"].map((size) => ({ color: YASIL, size, price: 5900, stock: 10 })) },

  { name: "Çuqun tava", brand: "Ocaqçı", category: "Mətbəx ləvazimatı", sold: 73,
    description: "Bütün plitələrə uyğun çuqun tava.", specs: { "Material": "Çuqun", "İnduksiya": "Uyğundur" },
    variants: [{ size: "24 sm", price: 3900, stock: 21 }, { size: "28 sm", price: 4900, stock: 15 }] },
  { name: "Armudu stəkan dəsti, 6 ədəd", brand: "Süfrə", category: "Mətbəx ləvazimatı", sold: 302,
    description: "Nəlbəkili klassik armudu stəkan dəsti.", specs: { "Material": "Şüşə", "Dəst": "6 stəkan, 6 nəlbəki" },
    variants: [{ price: 1890, was: 2290, stock: 55 }] },
  { name: "Yataq dəsti, ranfors", keywords: "mələfə yorğan üzü postel", brand: "Süfrə", category: "Ev tekstili", sold: 61,
    description: "Ranfors parçadan yataq dəsti.", specs: { "Tərkib": "100% pambıq" },
    variants: [{ color: AG, size: "Tək", price: 4900, stock: 14 }, { color: AG, size: "Cüt", price: 6900, was: 7900, stock: 17 }, { color: BEJ, size: "Cüt", price: 6900, was: 7900, stock: 3 }] },

  { name: "Taxta kublar, 50 ədəd", brand: "Balaca", category: "Oyuncaqlar", sold: 94,
    description: "Su əsaslı boya ilə rənglənmiş taxta kublar.", specs: { "Yaş": "3+", "Material": "Fıstıq ağacı" },
    variants: [{ price: 2690, stock: 26 }] },
  { name: "Məktəb çantası", keywords: "ryukzak bel çantası", brand: "Balaca", category: "Məktəb ləvazimatı", sold: 116,
    description: "Ortopedik arxalıqlı məktəb çantası.", specs: { "Həcm": "18 l", "Çəki": "850 q" },
    variants: [{ color: GOY, price: 4200, was: 5400, stock: 19 }, { color: YASIL, price: 4200, was: 5400, stock: 13 }] },
];
