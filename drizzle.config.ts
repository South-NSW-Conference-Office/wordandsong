import type { Config } from 'drizzle-kit';
import { config as loadEnv } from 'dotenv';

// Next.js loads .env.local for the app, but the drizzle-kit CLI runs outside it.
// Load the same file here so `generate` and `migrate` use the same database the
// dev server does.
loadEnv({ path: '.env.local' });

export default {
  schema: './src/lib/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? '',
  },
} satisfies Config;
