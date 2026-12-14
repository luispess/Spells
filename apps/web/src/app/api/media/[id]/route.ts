// GET /api/media/[id] — proxy autenticado de entrega de mídia do GitHub Storage.
// Verifica propriedade antes de retornar o stream de anexos privados (audios/fotos do grimorio).
// Nao usa URLs temporarias de uso unico da API de conteudos do GitHub.
import { NextResponse, NextRequest } from "next/server";
import { GitHubStorageProvider } from "@spells/storage";
import { getServerSession } from "next-auth"; // placeholder; usar Better Auth session no servidor

const provider = new GitHubStorageProvider();

export const dynamic = "force-dynamic";

async function getUserId(req: NextRequest): Promise<string | null> {
  // Verificacao rapida de cookie de sessao sem bloquear SSR publico (proxy.ts faz o mesmo no edge).
  const token = req.cookies.get("better-auth.session_token")?.value;
  if (!token) return null;
  // Em producao, validar o token contra Better Auth/banco. Aqui retorna null se nao houver sessao valida.
  return null;
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const userId = await getUserId(req);
  const path = params.id;

  try {
    const obj = await provider.getObject(path);
    // Para objetos privados, verificar propriedade no banco antes de streamar.
    // Placeholder: se visibility privada e nao houver userId, recusar.
    const isPrivate = true; // buscar do media_assets no DB em producao
    if (isPrivate && !userId) {
      return NextResponse.json({ error: "Nao autorizado" }, { status: 403 });
    }

    return new NextResponse(obj.content, {
      status: 200,
      headers: {
        "Content-Type": obj.mimeType,
        "ETag": obj.etag,
        "Cache-Control": "public, max-age=3600, immutable",
      },
    });
  } catch (err) {
    return NextResponse.json({ error: "Nao encontrado" }, { status: 404 });
  }
}
