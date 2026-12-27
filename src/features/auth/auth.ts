import "server-only";
import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { cache } from "react";
import { z } from "zod";
import { db } from "@/lib/db";
import { phoneSchema } from "@/lib/phone";
import { getSecret } from "@/lib/secret";
import { verifyOtp } from "./otp";

declare module "next-auth" {
  interface Session {
    user: { id: string } & DefaultSession["user"];
  }
}

const credentials = z.object({ phone: phoneSchema, code: z.string().regex(/^\d{6}$/) });

export const { handlers, auth, signIn, signOut } = NextAuth(() => ({
  secret: getSecret(),
  trustHost: true,
  session: { strategy: "jwt", maxAge: 30 * 24 * 3600 },
  pages: { signIn: "/giris" },
  providers: [
    Credentials({
      id: "otp",
      credentials: { phone: {}, code: {} },
      // Kod burada yoxlanır, çünki Auth.js bu ünvanı birbaşa çağırmağa da icazə verir
      async authorize(input) {
        const parsed = credentials.safeParse(input);
        if (!parsed.success) return null;
        const { phone, code } = parsed.data;
        if (!(await verifyOtp(phone, code))) return null;

        const user = await db.user.upsert({
          where: { phone },
          create: { phone, phoneVerified: new Date() },
          update: { phoneVerified: new Date() },
          select: { id: true, role: true, isActive: true },
        });
        // Demo kodu ekranda göründüyü üçün işçi hesablarına bu yolla girmək olmaz
        return user.isActive && user.role === "CUSTOMER" ? { id: user.id } : null;
      },
    }),
  ],
  callbacks: {
    session: ({ session, token }) => ({ ...session, user: { ...session.user, id: token.sub ?? "" } }),
  },
}));

/** Rol və aktivlik hər sorğuda bazadan oxunur ki, dəyişiklik dərhal işləsin. */
export const getCurrentUser = cache(async () => {
  const id = (await auth())?.user.id;
  if (!id) return null;
  return db.user.findFirst({
    where: { id, isActive: true },
    select: { id: true, name: true, phone: true, email: true, role: true, defaultAddressId: true },
  });
});
