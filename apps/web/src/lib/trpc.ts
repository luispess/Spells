"use client";

import { createTRPCProxyClient, httpBatchLink } from "@trpc/client";
import superjson from "superjson";
import type { AppRouter } from "@spells/api";

const getUrl = () => {
  if (typeof window === "undefined") return process.env.API_URL;
  return process.env.NEXT_PUBLIC_API_URL || window.location.origin;
};

export const trpc = createTRPCProxyClient<AppRouter>({
  links: [
    httpBatchLink({
      url: getUrl(),
      transformer: superjson,
    }),
  ],
});

export type { AppRouter };
