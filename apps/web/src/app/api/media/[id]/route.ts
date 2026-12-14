// GET /api/media/[id] — proxy de entrega de mídia do GitHub Storage.
// Sirve ativos públicos via proxy cacheado (não usa URLs temporárias de uso único
// da API de conteúdos do GitHub). Anexos privados são servidos aqui após verificação
// de propriedade do usuário (implementação a concluir com Better Auth + Drizzle).
import { NextResponse, NextRequest } from "next/server";
import { GitHubStorageProvider } from "@spells/storage";

const provider = new GitHubStorageProvider();

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const path = params.id;

  try {
    const obj = await provider.getObject(path);
    return new NextResponse(Uint8Array.from(obj.content), {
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
