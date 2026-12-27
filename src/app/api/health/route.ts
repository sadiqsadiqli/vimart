import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Monitorinq üçün: tətbiq və baza işləyirmi? */
export async function GET() {
  try {
    await db.$queryRaw`SELECT 1`;
    return Response.json({ status: "ok" });
  } catch (error) {
    console.error("health check:", error);
    return Response.json({ status: "error" }, { status: 503 });
  }
}
