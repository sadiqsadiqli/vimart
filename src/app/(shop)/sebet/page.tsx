import type { Metadata } from "next";
import { MessagePage } from "@/components/layout/message-page";

export const metadata: Metadata = { title: "Səbət" };

export default function CartPage() {
  return <MessagePage title="Səbət" text="Səbət və sifariş 4-cü mərhələdə əlavə olunacaq." />;
}
