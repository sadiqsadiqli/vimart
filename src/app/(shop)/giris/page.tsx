import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { getCurrentUser } from "@/features/auth/auth";
import { safeNext } from "@/lib/safe-redirect";

export const metadata: Metadata = { title: "Giriş" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const next = safeNext((await searchParams).next);
  if (await getCurrentUser()) redirect(next);

  return (
    <main id="mezmun" className="container-page max-w-md py-12 lg:py-16">
      <h1 className="text-3xl font-extrabold tracking-tight">Daxil ol</h1>
      <p className="mt-2 text-muted-foreground">Hesabınız yoxdursa, ilk girişdə yaranacaq. Demodur: real nömrə yazmayın, məsələn 050 000 00 01 işlədin.</p>
      <LoginForm next={next} />
    </main>
  );
}
