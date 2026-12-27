/** Girişdən sonra yalnız öz saytımızdakı ünvana qayıdılır (open redirect qorunması). */
export function safeNext(value: unknown, fallback = "/hesab"): string {
  if (typeof value !== "string" || !/^\/(?![/\\])/.test(value)) return fallback;
  const url = new URL(value, "http://vimart.local");
  return url.origin === "http://vimart.local" ? url.pathname + url.search : fallback;
}
