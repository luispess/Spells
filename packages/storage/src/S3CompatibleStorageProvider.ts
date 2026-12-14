// S3CompatibleStorageProvider — adaptador opcional pronto para Railway Storage Buckets ou Cloudflare R2.
import * as crypto from "crypto";
// Usado caso o tráfego de mídia, a Política de Uso Aceitável do GitHub (que proíbe uso como CDN
// público/file locker) ou exigências de apagamento sem histórico Git (LGPD) exijam migração.
// A API tRPC nao muda ao alternar provedores.

import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
  DeleteObjectCommand,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3";
import {
  StorageProvider,
  type StorageObject,
  type PutResult,
  type ListResult,
  type DeleteResult,
  type StorageQuota,
} from "./provider";

export class S3CompatibleStorageProvider implements StorageProvider {
  readonly name = "s3";

  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly baseUrl?: string;

  constructor(opts?: {
    bucket?: string;
    region?: string;
    endpoint?: string;
    accessKeyId?: string;
    secretAccessKey?: string;
    baseUrl?: string;
  }) {
    this.bucket = opts?.bucket ?? process.env.S3_BUCKET ?? "";
    this.baseUrl = opts?.baseUrl ?? process.env.S3_BASE_URL;
    this.client = new S3Client({
      region: opts?.region ?? process.env.S3_REGION ?? "us-east-1",
      endpoint: opts?.endpoint ?? process.env.S3_ENDPOINT,
      forcePathStyle: !!process.env.S3_FORCE_PATH_STYLE,
      credentials: {
        accessKeyId: opts?.accessKeyId ?? process.env.S3_ACCESS_KEY_ID ?? "",
        secretAccessKey: opts?.secretAccessKey ?? process.env.S3_SECRET_ACCESS_KEY ?? "",
      },
    });
  }

  async putObject(
    path: string,
    content: Buffer | Uint8Array | string,
    mimeType: string,
    visibility: "PUBLIC" | "PRIVATE"
  ): Promise<PutResult> {
    // visibility e controlado pelo bucket + proxy de servidor; mimeType e gravado no objeto S3.
    void visibility;
    const buf = Buffer.isBuffer(content)
      ? content
      : content instanceof Uint8Array
        ? Buffer.from(content)
        : Buffer.from(content, "utf8");

    const MAX = 25 * 1024 * 1024;
    if (buf.length > MAX) {
      throw new Error(`Arquivo excede 25 MB`);
    }

    const key = this.uniquePath(path);
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: buf,
        ContentType: mimeType,
      })
    );

    return {
      path: key,
      commitSha: "",
      sizeBytes: buf.length,
      url: this.baseUrl ? `${this.baseUrl}/${key}` : key,
    };
  }

  async getObject(path: string): Promise<{
    content: Buffer;
    mimeType: string;
    etag: string;
  }> {
    const res = await this.client.send(
      new GetObjectCommand({ Bucket: this.bucket, Key: path })
    );
    const chunks: Buffer[] = [];
    // eslint-disable-next-line no-restricted-syntax
    for await (const chunk of res.Body as any) {
      chunks.push(Buffer.from(chunk));
    }
    return {
      content: Buffer.concat(chunks),
      mimeType: res.ContentType ?? "application/octet-stream",
      etag: res.ETag ?? "",
    };
  }

  async deleteObject(path: string): Promise<DeleteResult> {
    await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: path }));
    return { path, deleted: true };
  }

  async listObjects(prefix?: string, limit = 100, cursor?: string): Promise<ListResult> {
    const res = await this.client.send(
      new ListObjectsV2Command({
        Bucket: this.bucket,
        Prefix: prefix,
        MaxKeys: limit,
        ContinuationToken: cursor,
      })
    );
    const objects: StorageObject[] = (res.Contents ?? []).map((it) => ({
      path: it.Key ?? "",
      sizeBytes: it.Size ?? 0,
      mimeType: "application/octet-stream",
      etag: it.ETag ?? "",
      lastModified: it.LastModified ?? new Date(),
      visibility: "PUBLIC",
    }));
    return {
      objects,
      hasMore: res.IsTruncated ?? false,
      cursor: res.NextContinuationToken,
    };
  }

  objectUrl(path: string): string {
    return this.baseUrl ? `${this.baseUrl}/${path}` : path;
  }

  async quota(): Promise<StorageQuota> {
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
    const id = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2);
    const parts = originalPath.split("/");
    const fileName = parts.pop() ?? "file";
    const dot = fileName.lastIndexOf(".");
    if (dot > 0) {
      parts.push(`${fileName.slice(0, dot)}-${id}${fileName.slice(dot)}`);
    } else {
      parts.push(`${fileName}-${id}`);
    }
    return parts.join("/");
  }
}
