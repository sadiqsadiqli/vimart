import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Yalnız başlıq və izahdan ibarət səhifə: 404 və hələ qurulmamış bölmələr. */
export function MessagePage({ title, text }: { title: string; text: string }) {
  return (
    <main id="mezmun" className="container-page py-16 lg:py-24">
      <h1 className="text-4xl font-extrabold tracking-tight break-words">{title}</h1>
      <p className="mt-3 max-w-prose text-lg text-muted-foreground">{text}</p>
      <Button asChild className="mt-6">
        <Link href="/">Ana səhifəyə qayıt</Link>
      </Button>
    </main>
  );
}
