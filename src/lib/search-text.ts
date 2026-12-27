const AZ_FOLD: Record<string, string> = {
  ə: "e", ö: "o", ü: "u", ş: "s", ç: "c", ğ: "g", ı: "i",
};

/**
 * Mətni axtarış üçün sadələşdirir: "Şəkərsiz ŞİRƏ" → "sekersiz sire".
 * Həm bazadakı searchText, həm də istifadəçinin sorğusu bu funksiyadan keçir,
 * ona görə "sekersiz" yazan da "şəkərsiz" məhsulu tapır.
 * Yazı səhvlərini isə bazadakı pg_trgm oxşarlığı tutur.
 */
export function normalizeSearch(text: string): string {
  return text
    .toLocaleLowerCase("az")
    .replace(/[əöüşçğı]/g, (ch) => AZ_FOLD[ch] ?? ch)
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** "Kənd südü 3,2%" → "kend-sudu-3-2" */
export function slugify(text: string): string {
  return normalizeSearch(text).replace(/ /g, "-");
}
