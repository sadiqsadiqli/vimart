import { getCardsByIds } from "@/features/catalog/queries";
import { searchProductIds } from "@/features/catalog/search";

/** Axtarış sətrinin təklifləri: GET /api/search?q=cay */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return Response.json({ products: [] });

  const cards = await getCardsByIds((await searchProductIds(q)).slice(0, 6));
  return Response.json(
    { products: cards.map(({ slug, name, price, isFrom, image }) => ({ slug, name, price, isFrom, image })) },
    { headers: { "Cache-Control": "public, max-age=60" } },
  );
}
