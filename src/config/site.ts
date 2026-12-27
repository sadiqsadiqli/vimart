/** Öz domeni yoxdursa, Vercel-in verdiyi əsas ünvan götürülür. */
function siteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  const vercelHost = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercelHost ? `https://${vercelHost}` : "http://localhost:3000";
}

export const site = {
  name: "VIMART",
  slogan: "Axtardığın hər şey burada",
  description: "Ərzaqdan elektronikaya qədər hər şey bir yerdə: Azərbaycan üçün onlayn hipermarket.",
  url: siteUrl(),
  author: { name: "Sadiq Sadiqli", url: "https://sadigsadigli.com" },
} as const;
