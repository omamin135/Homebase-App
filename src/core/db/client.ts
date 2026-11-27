import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';

export const sqlite = openDatabaseSync('homebase.db');

// SQLite ignores foreign keys unless this is on, and it is per connection.
sqlite.execSync('PRAGMA foreign_keys = ON;');

// Only repository implementations should import these. No schema is passed in:
// core must not import module schemas, and repositories use the query builder
// (`db.select().from(table)`), not the relational `db.query` API.
export const db = drizzle(sqlite);
