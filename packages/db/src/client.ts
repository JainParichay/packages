import { PrismaPg } from '@prisma/adapter-pg';

export interface DatabaseClientOptions {
  connectionString?: string;
  globalKey?: string;
  cacheInDevelopment?: boolean;
}

export function requireDatabaseUrl(connectionString?: string): string {
  const url = connectionString ?? process.env.DATABASE_URL;

  if (!url) {
    throw new Error('DATABASE_URL is not set');
  }

  return url;
}

export function createPgAdapter(connectionString?: string): PrismaPg {
  return new PrismaPg({
    connectionString: requireDatabaseUrl(connectionString),
  });
}

export function createDatabaseClient<TClient>(
  create: (adapter: PrismaPg) => TClient,
  options: DatabaseClientOptions = {},
): TClient {
  const { globalKey = 'prisma', cacheInDevelopment = true } = options;
  const globalStore = globalThis as typeof globalThis & Record<string, unknown>;
  const cached = globalStore[globalKey] as TClient | undefined;

  if (cached) {
    return cached;
  }

  const client = create(createPgAdapter(options.connectionString));

  if (cacheInDevelopment && process.env.NODE_ENV !== 'production') {
    globalStore[globalKey] = client;
  }

  return client;
}
