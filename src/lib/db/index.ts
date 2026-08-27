import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from './schema';

/**
 * The database connection.
 *
 * `node-postgres` is used rather than Neon's HTTP driver so that one code path
 * serves both local development against a plain Postgres and production against
 * Neon. On Vercel, point DATABASE_URL at Neon's *pooled* connection string —
 * serverless functions open a connection per invocation, and the unpooled
 * endpoint exhausts its connection limit under any real traffic.
 *
 * The connection is built lazily, on first query rather than on import. Building
 * it at module scope would mean that merely importing this file threw when
 * DATABASE_URL was absent, and `next build` imports route modules while
 * collecting page data — so a missing variable at build time would fail the
 * build rather than the one request that actually needed the database.
 *
 * The pool is cached on `globalThis` because Next.js re-evaluates modules on
 * every edit in development; without this, each save would leak a pool and
 * Postgres would start refusing connections after a few dozen of them.
 */

declare global {
  // eslint-disable-next-line no-var
  var __wsPool: Pool | undefined;
}

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super('DATABASE_URL is not set — booking storage is unavailable.');
    this.name = 'DatabaseNotConfiguredError';
  }
}

function getPool(): Pool {
  if (!global.__wsPool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new DatabaseNotConfiguredError();

    const isLocal = url.includes('localhost') || url.includes('127.0.0.1');
    global.__wsPool = new Pool({
      connectionString: url,
      // Neon requires TLS; a local dev Postgres generally has none.
      ssl: isLocal ? false : { rejectUnauthorized: true },
    });
  }
  return global.__wsPool;
}

let cached: NodePgDatabase<typeof schema> | undefined;

/** The Drizzle client. Throws DatabaseNotConfiguredError if DATABASE_URL is unset. */
export function getDb(): NodePgDatabase<typeof schema> {
  if (!cached) cached = drizzle(getPool(), { schema });
  return cached;
}

/** Whether booking storage is available. Callers can degrade instead of throwing. */
export const isDatabaseConfigured = () => Boolean(process.env.DATABASE_URL);

export { schema };
