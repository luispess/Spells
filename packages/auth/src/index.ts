// @spells/auth — configuracao centralizada do Better Auth.
// Plugins: drizzleAdapter, nextCookies() (sempre por ultimo no servidor web), @better-auth/expo (mobile).
// Suporta email/senha, Google e estrutura para Sign in with Apple.

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "drizzle-orm/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { expo } from "@better-auth/expo";
import type { BetterAuthOptions } from "better-auth";
import { db } from "@spells/db/client";

export function createAuth(opts: Partial<BetterAuthOptions> = {}) {
  const baseOptions: BetterAuthOptions = {
    database: drizzleAdapter(db as never, { provider: "pg" }),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
    },
    socialProviders: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID ?? "",
        clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      },
    },
    account: {
      accountLinking: { emailVerification: true },
    },
    user: {
      additionalFields: {
        pseudonym: { type: "string", required: false, input: true },
        ageVerified: { type: "boolean", required: false, defaultValue: false },
        birthDataConsent: { type: "boolean", required: false, defaultValue: false },
        aiConsent: { type: "boolean", required: false, defaultValue: false },
        bigThreeVisible: { type: "boolean", required: false, defaultValue: true },
        birthDataVisible: { type: "boolean", required: false, defaultValue: false },
      },
    },
    ...opts,
  };

  return betterAuth(baseOptions as never) as unknown as ReturnType<typeof betterAuth>;
}

export const webAuth = createAuth({
  plugins: [nextCookies()],
});

export const mobileAuth = createAuth({
  plugins: [expo()],
});

export async function getCurrentUser(sessionToken: string) {
  const session = await webAuth.api.getSession({ sessionToken });
  if (!session?.session?.user) return null;
  return { session: session.session, user: session.session.user };
}

export async function deleteUserAccount(userId: string) {
  await webAuth.api.deleteUser({ userId });
}

export type Session = { user: { id: string } };
