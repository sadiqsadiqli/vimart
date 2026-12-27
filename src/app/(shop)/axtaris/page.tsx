import type { Metadata } from "next";
import { MessagePage } from "@/components/layout/message-page";

export const metadata: Metadata = { title: "Axtarış" };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 100) : "";
  return <MessagePage title={query ? `Axtarış: ${query}` : "Axtarış"} text="Axtarış nəticələri 3-cü mərhələdə əlavə olunacaq." />;
}
