import { PrismaPg } from '@prisma/adapter-pg';

export interface DatabaseClientOptions {
  connectionString?: string;
  globalKey?: string | symbol;
  cache?: boolean;
}

type CacheLookupOptions = Pick<
  DatabaseClientOptions,
  'connectionString' | 'globalKey'
>;

const globalStore = globalThis as typeof globalThis &
  Record<string | symbol, unknown>;

export function requireDatabaseUrl(connectionString?: string): string {
  const url = connectionString || process.env.DATABASE_URL;

  if (!url) {
    throw new Error(
      '@jainparichay/db: no database URL — pass options.connectionString or set DATABASE_URL',
    );
  }

  return url;
}

export function createPgAdapter(connectionString?: string): PrismaPg {
  return new PrismaPg({
    connectionString: requireDatabaseUrl(connectionString),
  });
}

function defaultGlobalKey(connectionString: string): string {
  return `@jainparichay/db:${connectionString}`;
}

function resolveGlobalKey(options: CacheLookupOptions): string | symbol {
  if (options.globalKey !== undefined) {
    return options.globalKey;
  }

  return defaultGlobalKey(requireDatabaseUrl(options.connectionString));
}

export function createDatabaseClient<TClient>(
  create: (adapter: PrismaPg) => TClient,
  options: DatabaseClientOptions = {},
): TClient {
  const { cache = process.env.NODE_ENV !== 'production' } = options;
  const key = resolveGlobalKey(options);

  if (cache) {
    const cached = globalStore[key] as TClient | undefined;

    if (cached) {
      return cached;
    }
  }

  const client = create(createPgAdapter(options.connectionString));

  if (cache) {
    globalStore[key] = client;
  }

  return client;
}

/**
 * Clears a cached client so the next `createDatabaseClient` call rebuilds it.
 * Pass the same `connectionString` or `globalKey` used to create the entry.
 */
export function resetDatabaseClient(options: CacheLookupOptions = {}): void {
  delete globalStore[resolveGlobalKey(options)];
}
