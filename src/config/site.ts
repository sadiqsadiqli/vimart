export const site = {
  name: "VIMART",
  slogan: "Axtardığın hər şey burada",
  description: "Ərzaqdan elektronikaya qədər hər şey bir yerdə: Azərbaycan üçün onlayn hipermarket.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  author: { name: "Sadiq Sadiqli", url: "https://sadigsadigli.com" },
} as const;
