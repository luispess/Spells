// Interface desacoplada de armazenamento de objetos.
// Implementacoes: GitHubStorageProvider (padrao ativo) e S3CompatibleStorageProvider (opcional).

export interface StorageObject {
  path: string;
  sizeBytes: number;
  mimeType: string;
  etag: string;
  lastModified: Date;
  visibility: "PUBLIC" | "PRIVATE";
}

export interface PutResult {
  path: string;
  commitSha: string;
  sizeBytes: number;
  url: string; // URL de acesso (pode ser proxy/assinado, nao temporaria de uso unico)
}

export interface ListResult {
  objects: StorageObject[];
  hasMore: boolean;
  cursor?: string;
}

export interface DeleteResult {
  path: string;
  deleted: boolean;
}

export interface StorageQuota {
  estimatedSizeMB: number;
  recommendedLimitMB: number; // 1024 (1 GB)
  softLimitMB: number; // 5120 (5 GB)
  overRecommended: boolean;
  overSoftLimit: boolean;
}

export interface StorageProvider {
  readonly name: string;
  putObject(
    path: string,
    content: Buffer | Uint8Array | string,
    mimeType: string,
    visibility: "PUBLIC" | "PRIVATE",
    opts?: { expectedSha?: string }
  ): Promise<PutResult>;
  getObject(path: string): Promise<{ content: Buffer; mimeType: string; etag: string }>;
  deleteObject(path: string): Promise<DeleteResult>;
  listObjects(prefix?: string, limit?: number, cursor?: string): Promise<ListResult>;
  objectUrl(path: string): string; // URL de servico (proxy para publico, autenticada para privado)
  quota(): Promise<StorageQuota>;
}
