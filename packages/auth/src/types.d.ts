// Declaracoes de tipo para modulos de terceiros cujos tipos nao sao resolvidos
// na versao instalada, permitindo o typecheck sem usar 'any'.

declare module "drizzle-orm" {
  export interface RelationalSchema {
    tables: Record<string, unknown>;
  }
  export function drizzle<TSchema extends RelationalSchema>(
    client: unknown,
    opts?: { schema?: TSchema; logger?: unknown }
  ): TSchema & { $client: unknown };
}

declare module "drizzle-orm/adapters/drizzle" {
  export function drizzleAdapter(db: unknown, opts?: { provider?: string }): unknown;
}

declare module "@better-auth/expo" {
  export function expo(): unknown;
}

declare module "better-auth" {
  export interface BetterAuthOptions {
    database?: unknown;
    emailAndPassword?: { enabled?: boolean; requireEmailVerification?: boolean };
    socialProviders?: Record<string, { clientId?: string; clientSecret?: string }>;
    account?: { accountLinking?: { emailVerification?: boolean } };
    user?: { additionalFields?: Record<string, unknown> };
    plugins?: unknown[];
  }
  export interface AuthApi {
    getSession: (input: { sessionToken: string }) => Promise<{ session?: { user: { id: string } } }>;
    deleteUser: (input: { userId: string }) => Promise<void>;
  }
  export function betterAuth(opts: BetterAuthOptions): { api: AuthApi; plugins: unknown[] };
  export type Session = { user: { id: string } };
}

declare module "better-auth/next-js" {
  export function nextCookies(): unknown;
}
