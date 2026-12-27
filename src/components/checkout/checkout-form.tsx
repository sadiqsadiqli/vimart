"use client";

import { startTransition, useActionState, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import type { DeliveryMethod } from "@/generated/prisma/enums";
import { placeOrderAction } from "@/features/checkout/actions";
import { deliveryFee, deliveryMethodNames, deliveryTime, paymentMethodNames, type Rate } from "@/features/checkout/delivery";
import type { RegionGroup, SavedAddress } from "@/features/checkout/queries";
import { formatAddress } from "@/features/checkout/schema";
import { formatAzn } from "@/lib/money";
import { formatPhone } from "@/lib/phone";
import { cn } from "@/lib/utils";

type Props = {
  idempotencyKey: string;
  subtotal: number;
  regionGroups: RegionGroup[];
  rates: Rate[];
  user: { name: string | null; phone: string | null } | null;
  addresses: SavedAddress[];
  /** Səbətin xülasəsi (serverdə hazırlanır) */
  children: ReactNode;
};

const paymentHints = {
  ONLINE_CARD: "Demo ödəniş səhifəsi açılacaq, kart məlumatı istənilmir",
  CASH_ON_DELIVERY: "Kuryerə nağd ödəyirsiniz",
  CARD_ON_DELIVERY: "Kuryerdə POS-terminal olur",
} as const;

export function CheckoutForm({ idempotencyKey, subtotal, regionGroups, rates, user, addresses, children }: Props) {
  const [state, action, isPending] = useActionState(placeOrderAction, {});
  const [address, setAddress] = useState<SavedAddress | undefined>(addresses[0]);
  const [regionId, setRegionId] = useState(address?.regionId ?? "");
  const [method, setMethod] = useState<DeliveryMethod>("STANDARD");
  /** Xətadan sonra dəyişdirilən sahələr: onların xətası gizlədilir */
  const [edited, setEdited] = useState<ReadonlySet<string>>(new Set());
  const form = useRef<HTMLFormElement>(null);
  const regionFieldId = useId();

  const zone = regionGroups.flatMap((g) => g.regions).find((r) => r.id === regionId)?.zone;
  const available = rates.filter((r) => r.zone === zone);
  const rate = available.find((r) => r.method === method) ?? available[0];
  const fee = rate && deliveryFee(rate, subtotal);
  const total = subtotal + (fee ?? 0);
  const error = (name: string) => (edited.has(name) ? undefined : state.errors?.[name]?.[0]);

  // Xəta gələndə birinci səhv sahəyə keç
  useEffect(() => {
    if (state.errors) form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  // onSubmit ilə göndərilir ki, xəta olanda React yazılanları silməsin
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
    setEdited(new Set());
  };

  const onChange = (event: FormEvent<HTMLFormElement>) => {
    const { name } = event.target as HTMLInputElement;
    if (state.errors?.[name] && !edited.has(name)) setEdited(new Set([...edited, name]));
  };

  const chooseAddress = (next: SavedAddress | undefined) => {
    setAddress(next);
    setRegionId(next?.regionId ?? "");
  };

  return (
    <form ref={form} action={action} onSubmit={onSubmit} onChange={onChange} noValidate className="lg:grid lg:grid-cols-[1fr_24rem] lg:items-start lg:gap-14">
      <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
      <input type="hidden" name="expectedTotal" value={total} />

      <div className="space-y-10">
        {addresses.length > 0 && (
          <Section title="Yadda saxlanmış ünvanlar">
            <div className="grid gap-3 sm:grid-cols-2">
              {addresses.map((a) => (
                <Choice key={a.id} name="savedAddress" value={a.id} checked={address?.id === a.id} onChange={() => chooseAddress(a)} title={formatAddress(a)} hint={[a.region.parent?.name, a.region.name].filter(Boolean).join(", ")} />
              ))}
              <Choice name="savedAddress" value="" checked={!address} onChange={() => chooseAddress(undefined)} title="Yeni ünvan" hint="Aşağıda doldurun" />
            </div>
          </Section>
        )}

        {/* key: başqa ünvan seçiləndə sahələr onun məlumatı ilə yenidən qurulur */}
        <div key={address?.id ?? "yeni"} className="space-y-10">
          <Section title="Əlaqə">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Ad və soyad" name="customerName" required autoComplete="name" defaultValue={address?.fullName ?? user?.name ?? ""} error={error("customerName")} />
              <Field label="Mobil nömrə" name="customerPhone" required type="tel" autoComplete="tel" placeholder="050 123 45 67" defaultValue={formatPhone(address?.phone ?? user?.phone ?? "")} error={error("customerPhone")} />
            </div>
          </Section>

          <Section title="Çatdırılma ünvanı">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor={regionFieldId} className="mb-1.5 block font-semibold">Şəhər və ya rayon</label>
                <select
                  id={regionFieldId}
                  name="regionId"
                  required
                  value={regionId}
                  onChange={(e) => setRegionId(e.target.value)}
                  aria-invalid={Boolean(error("regionId"))}
                  aria-describedby={`${regionFieldId}-error`}
                  className={cn("h-11 w-full rounded-md border border-input bg-background px-3", error("regionId") && "border-destructive")}
                >
                  <option value="">Seçin</option>
                  {regionGroups.map((group) => (
                    <optgroup key={group.label} label={group.label}>
                      {group.regions.map((region) => (
                        <option key={region.id} value={region.id}>
                          {group.label === "Bakı" ? `Bakı, ${region.name}` : region.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <FieldError id={`${regionFieldId}-error`} message={error("regionId")} />
              </div>
              <Field label="Qəsəbə və ya kənd" name="settlement" defaultValue={address?.settlement ?? ""} error={error("settlement")} />
              <Field label="Küçə" name="street" required autoComplete="address-line1" defaultValue={address?.street ?? ""} error={error("street")} />
              <Field label="Bina və ya ev" name="building" required defaultValue={address?.building ?? ""} error={error("building")} />
              <Field label="Mənzil" name="apartment" defaultValue={address?.apartment ?? ""} error={error("apartment")} />
              <Field label="Oriyentir" name="landmark" className="sm:col-span-2" defaultValue={address?.landmark ?? ""} error={error("landmark")} />
              <Field label="Kuryer üçün qeyd" name="note" className="sm:col-span-2" error={error("note")} />
            </div>
            {user && !address && (
              <label className="mt-4 flex min-h-11 w-fit cursor-pointer items-center gap-3">
                <input type="checkbox" name="saveAddress" value="1" defaultChecked className="size-5 accent-primary" />
                Bu ünvanı yadda saxla
              </label>
            )}
          </Section>
        </div>

        <Section title="Çatdırılma vaxtı">
          {available.length === 0 ? (
            <p className="text-muted-foreground">Əvvəlcə şəhər və ya rayonu seçin.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {available.map((r) => {
                const price = deliveryFee(r, subtotal);
                return (
                  <Choice key={r.method} name="deliveryMethod" value={r.method} checked={r === rate} onChange={() => setMethod(r.method)} title={`${deliveryMethodNames[r.method]}, ${deliveryTime(r)}`} hint={price === 0 ? "Pulsuz" : formatAzn(price)} />
                );
              })}
            </div>
          )}
        </Section>

        <Section title="Ödəniş üsulu">
          <div className="grid gap-3 sm:grid-cols-2">
            {(Object.keys(paymentHints) as (keyof typeof paymentHints)[]).map((m, i) => (
              <Choice key={m} name="paymentMethod" value={m} defaultChecked={i === 0} title={paymentMethodNames[m]} hint={paymentHints[m]} />
            ))}
          </div>
        </Section>
      </div>

      <section aria-label="Sifarişin yekunu" className="mt-10 rounded-lg bg-secondary p-6 lg:sticky lg:top-24 lg:mt-0">
        {children}
        <dl className="mt-4 space-y-1.5 border-t border-input/40 pt-4">
          <Row label="Məhsullar" value={formatAzn(subtotal)} />
          <Row label="Çatdırılma" value={fee === undefined ? "Ünvanı seçin" : fee === 0 ? "Pulsuz" : formatAzn(fee)} />
          <Row label="Cəmi" value={formatAzn(total)} strong />
        </dl>
        {state.message && <p role="alert" className="mt-4 font-semibold text-destructive">{state.message}</p>}
        <Button type="submit" variant="accent" size="lg" disabled={isPending} className="mt-5 w-full">
          {isPending ? "Göndərilir" : "Sifarişi təsdiqlə"}
        </Button>
        <p className="mt-3 text-sm text-muted-foreground">Bu, demodur: real sifariş göndərilmir. Real ad, nömrə və ünvan yazmayın.</p>
      </section>
    </form>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-4 text-xl font-extrabold tracking-tight">{title}</legend>
      {children}
    </fieldset>
  );
}

type ChoiceProps = { name: string; value: string; title: string; hint: string; checked?: boolean; defaultChecked?: boolean; onChange?: () => void };

function Choice({ title, hint, ...input }: ChoiceProps) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-md border border-input p-4 hover:bg-secondary has-checked:border-primary has-checked:bg-secondary has-checked:ring-1 has-checked:ring-primary">
      <input type="radio" {...input} className="mt-0.5 size-5 shrink-0 accent-primary" />
      <span className="min-w-0 break-words">
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm text-muted-foreground">{hint}</span>
      </span>
    </label>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={cn("flex items-baseline justify-between gap-4", strong && "pt-2 text-lg font-extrabold")}>
      <dt>{label}</dt>
      <dd className={cn(strong && "text-2xl")}>{value}</dd>
    </div>
  );
}
