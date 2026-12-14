// Declaracao de tipo para pg (node-postgres) sem exigir @types/pg.
declare module "pg" {
  export interface QueryResult<T = any> {
    command: string;
    rowCount: number;
    rows: T[];
    fields: any[];
  }
  export interface PoolClient {
    query<T = any>(text: string, params?: any[]): Promise<QueryResult<T>>;
    release(): void;
  }
  export class Pool {
    constructor(options?: {
      connectionString?: string;
      ssl?: boolean | object;
      max?: number;
      idleTimeoutMillis?: number;
      connectionTimeoutMillis?: number;
    });
    query<T = any>(text: string, params?: any[]): Promise<QueryResult<T>>;
    connect(): Promise<PoolClient>;
    on(event: string, listener: (err: Error) => void): void;
    end(): Promise<void>;
  }
}
