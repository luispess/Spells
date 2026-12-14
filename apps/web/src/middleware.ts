// proxy.ts — verificacao rapida de cookie de sessao sem bloquear SSR publico.
// Roda no edge; apenas anexa informacao de sessao ao request quando disponivel.
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const sessionToken = req.cookies.get("better-auth.session_token")?.value;
  if (sessionToken) {
    res.headers.set("x-session-present", "1");
  } else {
    res.headers.set("x-session-present", "0");
  }
  return res;
}

export const config = {
  matcher: ["/api/:path*", "/grimorio/:path*", "/perfil/:path*", "/painel/:path*"],
};
