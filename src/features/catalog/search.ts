import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { normalizeSearch } from "@/lib/search-text";

const MAX_RESULTS = 200;
/** 1 = tam eyni, 0 = heç oxşamır. Aşağı saldıqca daha çox yazı səhvi bağışlanır. */
const SIMILARITY = 0.4;
/** 4-5 hərfli sözdə bir hərf çox şeyi dəyişir, ona görə tələb yüksəkdir. */
const SHORT_WORD_SIMILARITY = 0.6;

/**
 * Yazı səhvinə dözümlü axtarış (pg_trgm). Sorğunun hər sözü məhsulda ya hərfi
 * olmalı, ya da oxşar söz tapılmalıdır. Dəyərlər parametr kimi ötürülür.
 */
export async function searchProductIds(query: string): Promise<string[]> {
  const text = normalizeSearch(query.slice(0, 100));
  const words = [...new Set(text.split(" ").filter(Boolean))].slice(0, 6);
  if (words.length === 0) return [];

  const conditions = words.map((word) =>
    // Qısa sözdə oxşarlıq təsadüfi nəticə verir, ona görə yalnız sözün əvvəli yoxlanır
    word.length < 4
      ? Prisma.sql`(' ' || "searchText") LIKE ${`% ${word}%`}`
      : Prisma.sql`("searchText" LIKE ${`%${word}%`} OR (${word} <% "searchText" AND word_similarity(${word}, "searchText") >= ${word.length < 6 ? SHORT_WORD_SIMILARITY : SIMILARITY}))`,
  );

  const [, rows] = await db.$transaction([
    db.$executeRaw`SELECT set_config('pg_trgm.word_similarity_threshold', ${String(SIMILARITY)}, true)`,
    db.$queryRaw<{ id: string }[]>`
      SELECT "id"
      FROM "Product"
      WHERE "status" = 'ACTIVE' AND ${Prisma.join(conditions, " AND ")}
      ORDER BY word_similarity(${text}, "searchText") DESC, "soldCount" DESC, "id"
      LIMIT ${MAX_RESULTS}`,
  ]);
  return rows.map((row) => row.id);
}
