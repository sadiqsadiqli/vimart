"use client";

import { Button } from "@/components/ui/button";

export default function ShopError({ reset }: { reset: () => void }) {
  return (
    <main id="mezmun" className="container-page py-16">
      <h1 className="text-3xl font-extrabold tracking-tight">Səhifə yüklənmədi</h1>
      <p className="mt-2 text-lg text-muted-foreground">Serverlə əlaqə alınmadı. Bir az sonra yenidən yoxlayın.</p>
      <Button className="mt-5" onClick={reset}>Yenidən yoxla</Button>
    </main>
  );
}
