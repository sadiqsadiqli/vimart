import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MessagePage } from "@/components/layout/message-page";
import { getCategory } from "@/lib/categories";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategory((await params).slug);
  return { title: category?.name ?? "Kateqoriya tapılmadı" };
}

export default async function CategoryPage({ params }: Props) {
  const category = await getCategory((await params).slug);
  if (!category) notFound();
  return <MessagePage title={category.name} text="Məhsul siyahısı və filtrlər 3-cü mərhələdə əlavə olunacaq." />;
}
