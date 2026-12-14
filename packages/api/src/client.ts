// Cliente tRPC compartilhado (web + mobile). Aponta para a URL da API no Railway.
import { createTRPCProxyClient, httpBatchLink } from "@trpc/client";
import superjson from "superjson";
import type { AppRouter } from "./routers/app";

export function createTRPCClient(opts: { url: string; headers?: Record<string, string> }) {
  return createTRPCProxyClient<AppRouter>({
    links: [
      httpBatchLink({
        url: opts.url,
        headers: opts.headers,
        transformer: superjson,
      }),
    ],
  });
}
