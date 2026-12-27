import type { Metadata } from "next";
import { MessagePage } from "@/components/layout/message-page";

export const metadata: Metadata = { title: "Hesabım" };

export default function AccountPage() {
  return <MessagePage title="Hesabım" text="Giriş və profil 4-cü mərhələdə əlavə olunacaq." />;
}
