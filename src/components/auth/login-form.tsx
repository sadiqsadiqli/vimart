"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { requestCodeAction, verifyCodeAction, type LoginState } from "@/features/auth/actions";
import { formatPhone } from "@/lib/phone";

export function LoginForm({ next }: { next: string }) {
  const [request, requestAction, isRequesting] = useActionState(requestCodeAction, { step: "phone" });
  // Yeni kod istənəndə ikinci addım təmiz başlasın deyə hər cavabın öz açarı var
  return request.step === "code" ? (
    <CodeStep key={request.demoCode} request={request} next={next} />
  ) : (
    <form action={requestAction} className="mt-6 space-y-4">
      <Field label="Mobil nömrə" name="phone" type="tel" required autoComplete="tel" autoFocus placeholder="050 123 45 67" defaultValue={request.phone} error={request.error} />
      <Button type="submit" size="lg" disabled={isRequesting} className="w-full">{isRequesting ? "Göndərilir" : "Kod al"}</Button>
    </form>
  );
}

function CodeStep({ request, next }: { request: LoginState; next: string }) {
  const [state, verify, isVerifying] = useActionState(verifyCodeAction, request);
  const [code, setCode] = useState("");

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => verify(data));
  };

  return (
    <form action={verify} onSubmit={onSubmit} className="mt-6 space-y-4">
      <input type="hidden" name="phone" value={request.phone} />
      <input type="hidden" name="next" value={next} />
      <p>Nömrə: <strong>{formatPhone(request.phone ?? "")}</strong></p>
      {request.demoCode && (
        <p className="rounded-md bg-secondary p-4">
          Demoda SMS göndərilmir. Kodunuz: <strong className="text-xl tracking-widest">{request.demoCode}</strong>
        </p>
      )}
      <Field label="6 rəqəmli kod" name="code" required inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} error={state.error} />
      <Button type="submit" size="lg" disabled={isVerifying || code.length !== 6} className="w-full">{isVerifying ? "Yoxlanılır" : "Daxil ol"}</Button>
      <a href={`/giris?next=${encodeURIComponent(next)}`} className="inline-block py-2 font-semibold text-primary underline underline-offset-4">Nömrəni dəyiş</a>
    </form>
  );
}
