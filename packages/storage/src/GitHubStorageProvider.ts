// GitHubStorageProvider — adaptador padrao ativo.
import * as crypto from "crypto";
// Usa GitHub REST API (PUT/DELETE /repos/{owner}/{repo}/contents/{path} e Git Trees API
// para listagens acima de 1.000 arquivos).
// Isolamento obrigatorio: nunca grava no repositorio de codigo-fonte (Spells.git).
// Configurado via GITHUB_STORAGE_OWNER / GITHUB_STORAGE_REPO / GITHUB_STORAGE_BRANCH / GITHUB_STORAGE_TOKEN.

import {
  StorageProvider,
  type StorageObject,
  type PutResult,
  type ListResult,
  type DeleteResult,
  type StorageQuota,
} from "./provider";

const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MB rigido
const GITHUB_API = "https://api.github.com";

export class GitHubStorageProvider implements StorageProvider {
  readonly name = "github";

  private readonly owner: string;
  private readonly repo: string;
  private readonly branch: string;
  private readonly token: string;

  constructor(opts?: {
    owner?: string;
    repo?: string;
    branch?: string;
    token?: string;
  }) {
    this.owner = opts?.owner ?? process.env.GITHUB_STORAGE_OWNER ?? "";
    this.repo = opts?.repo ?? process.env.GITHUB_STORAGE_REPO ?? "";
    this.branch = opts?.branch ?? process.env.GITHUB_STORAGE_BRANCH ?? "main";
    this.token = opts?.token ?? process.env.GITHUB_STORAGE_TOKEN ?? "";
  }

  private headers(additional: Record<string, string> = {}) {
    return {
      Authorization: `token ${this.token}`,
      "User-Agent": "spells-storage-provider",
      "Accept": "application/vnd.github+json",
      ...additional,
    };
  }

  private async request(
    path: string,
    init: RequestInit = {}
  ): Promise<Response> {
    const url = `${GITHUB_API}${path}`;
    const res = await fetch(url, {
      ...init,
      headers: { ...this.headers(), ...(init.headers || {}) },
    });
    // Telemetria de rate limit
    const remaining = res.headers.get("x-ratelimit-remaining");
    const reset = res.headers.get("x-ratelimit-reset");
    if (remaining !== null) {
      const rem = Number(remaining);
      if (rem < 50) {
        const resetTime = reset ? new Date(Number(reset) * 1000).toISOString() : "desconhecido";
        // eslint-disable-next-line no-console
        console.warn(`[GitHubStorageProvider] rate limit baixo: ${rem} restante, reset em ${resetTime}`);
      }
    }
    return res;
  }

  async putObject(
    path: string,
    content: Buffer | Uint8Array | string,
    mimeType: string,
    visibility: "PUBLIC" | "PRIVATE",
    opts?: { expectedSha?: string }
  ): Promise<PutResult> {
    // mimeType e visibility fazem parte do contrato StorageProvider, mas o GitHub
    // nao armazena mime-type separado (e eh inferido) e a visibilidade e controlada
    // pelo repositorio de storage (privado) + proxy de servidor.
    void mimeType;
    void visibility;
    if (!this.owner || !this.repo || !this.token) {
      throw new Error("GitHubStorageProvider nao configurado: defina GITHUB_STORAGE_*");
    }

    const buf = Buffer.isBuffer(content)
      ? content
      : content instanceof Uint8Array
        ? Buffer.from(content)
        : Buffer.from(content, "utf8");

    if (buf.length > MAX_FILE_BYTES) {
      throw new Error(`Arquivo excede 25 MB (${Math.round(buf.length / 1024 / 1024)} MB)`);
    }

    // Nome unico (UUID/ULID) para evitar sobrescritas conflitantes
    const safePath = this.uniquePath(path);
    const encodedPath = encodeURIComponent(safePath).replace(/%2F/g, "/");

    // Busca SHA atual se existir (para atualizacao segura)
    let expectedSha = opts?.expectedSha;
    if (!expectedSha) {
      const head = await this.request(`/repos/${this.owner}/${this.repo}/contents/${encodedPath}?ref=${this.branch}`);
      if (head.ok) {
        const data = await head.json();
        expectedSha = data.sha;
      }
    }

    const body = {
      message: `spells: upload ${safePath}`,
      content: buf.toString("base64"),
      branch: this.branch,
      sha: expectedSha || undefined,
    };

    const res = await this.request(`/repos/${this.owner}/${this.repo}/contents/${encodedPath}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`GitHub PUT falhou (${res.status}): ${text}`);
    }

    const data = await res.json();
    const commitSha = data.commit?.sha || data.content?.sha || "";

    return {
      path: safePath,
      commitSha,
      sizeBytes: buf.length,
      url: this.objectUrl(safePath),
    };
  }

  async getObject(path: string): Promise<{
    content: Buffer;
    mimeType: string;
    etag: string;
  }> {
    const encodedPath = encodeURIComponent(path).replace(/%2F/g, "/");
    const res = await this.request(
      `/repos/${this.owner}/${this.repo}/contents/${encodedPath}?ref=${this.branch}`
    );
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`GitHub GET falhou (${res.status}): ${text}`);
    }
    const data = await res.json();
    const content = Buffer.from(data.content, "base64");
    return {
      content,
      mimeType: data.encoding === "base64" ? "application/octet-stream" : "text/plain",
      etag: data.sha,
    };
  }

  // mimeType e visibility sao mantidos na assinatura da interface, mas nao usados
  // diretamente na leitura do GitHub (o mime vem do proprio arquivo armazenado).

  async deleteObject(path: string): Promise<DeleteResult> {
    const encodedPath = encodeURIComponent(path).replace(/%2F/g, "/");
    // Busca SHA atual para deletar
    const head = await this.request(
      `/repos/${this.owner}/${this.repo}/contents/${encodedPath}?ref=${this.branch}`
    );
    if (!head.ok) {
      return { path, deleted: false };
    }
    const data = await head.json();
    const res = await this.request(
      `/repos/${this.owner}/${this.repo}/contents/${encodedPath}`,
      {
        method: "DELETE",
        body: JSON.stringify({
          message: `spells: delete ${path}`,
          branch: this.branch,
          sha: data.sha,
        }),
      }
    );
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`GitHub DELETE falhou (${res.status}): ${text}`);
    }
    return { path, deleted: true };
  }

  async listObjects(
    prefix?: string,
    limit = 100,
    cursor?: string
  ): Promise<ListResult> {
    // Git Trees API para listagens acima de 1.000 arquivos (recursivamente na branch)
    const treeRes = await this.request(
      `/repos/${this.owner}/${this.repo}/git/trees/${this.branch}?recursive=1`
    );
    if (!treeRes.ok) {
      const text = await treeRes.text().catch(() => "");
      throw new Error(`Git Trees falhou (${treeRes.status}): ${text}`);
    }
    const tree = await treeRes.json();
    const items: any[] = tree.tree || [];

    let filtered = items.filter((it) => it.type === "blob");
    if (prefix) {
      const p = prefix.startsWith("/") ? prefix.slice(1) : prefix;
      filtered = filtered.filter((it) => it.path.startsWith(p));
    }

    // Ordena por caminho
    filtered.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));

    const start = cursor ? filtered.findIndex((it) => it.path > cursor) : 0;
    const page = filtered.slice(Math.max(start, 0), Math.max(start, 0) + limit);
    const hasMore = Math.max(start, 0) + limit < filtered.length;
    const nextCursor = page.length > 0 ? page[page.length - 1].path : undefined;

    const objects: StorageObject[] = page.map((it) => ({
      path: it.path,
      sizeBytes: Number(it.size) || 0,
      mimeType: "application/octet-stream",
      etag: it.sha,
      lastModified: new Date(),
      visibility: "PUBLIC", // nao e possivel saber visibilidade via API de conteudo sem metadados extras
    }));

    return { objects, hasMore, cursor: nextCursor };
  }

  objectUrl(path: string): string {
    // URL de servico via proxy do backend (nao usa URL temporaria de uso unico da API de conteudos)
    return `/api/media/${encodeURIComponent(path)}`;
  }

  async quota(): Promise<StorageQuota> {
    // Estimativa aproximada via listagem (pode ser paginada). Mantemos abaixo de 1 GB recomendado.
    const all = await this.listObjects(undefined, 10000);
    const totalBytes = all.objects.reduce((sum, o) => sum + o.sizeBytes, 0);
    const estimatedMB = totalBytes / (1024 * 1024);
    return {
      estimatedSizeMB: estimatedMB,
      recommendedLimitMB: 1024,
      softLimitMB: 5120,
      overRecommended: estimatedMB > 1024,
      overSoftLimit: estimatedMB > 5120,
    };
  }

  private uniquePath(originalPath: string): string {
    // Mantem a extensao, insere UUID para evitar colisoes e sobrescritas
    const id = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2);
    const parts = originalPath.split("/");
    const fileName = parts.pop() ?? "file";
    const dot = fileName.lastIndexOf(".");
    if (dot > 0) {
      const base = fileName.slice(0, dot);
      const ext = fileName.slice(dot);
      parts.push(`${base}-${id}${ext}`);
    } else {
      parts.push(`${fileName}-${id}`);
    }
    return parts.join("/");
  }
}
