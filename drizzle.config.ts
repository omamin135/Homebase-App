import type { Config } from 'drizzle-kit';

export default {
  dialect: 'sqlite',
  driver: 'expo',
  // Core tables plus every module's tables. A new module's schema.ts is picked up by the glob.
  schema: ['./src/core/db/core-schema.ts', './src/modules/*/schema.ts'],
  out: './drizzle',
} satisfies Config;
