import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import { backupDatabaseAsync, deserializeDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';
import { db, sqlite } from '../db/client';
import { coreSetting } from '../db/core-schema';
import { newRowBase, nowIso } from '../db/ids';
import journal from '../../../drizzle/meta/_journal.json';
import migrations from '../../../drizzle/migrations';

export const SCHEMA_VERSION_KEY = 'SchemaVersion';

/** What a backup file contains, read without touching the live database. */
export type BackupInfo = {
  /** It has the tables every Homebase database has. */
  isHomebase: boolean;
  /** SQLite's own consistency check passed. */
  intact: boolean;
  /** Timestamp of the newest migration the backup has applied, or null if none. */
  lastMigrationMillis: number | null;
};

export interface BackupRepository {
  /** Current schema version = number of applied migrations in this build. */
  getSchemaVersion(): number;
  /** Timestamp of the newest migration this build knows about. */
  getLatestMigrationMillis(): number;
  /** Records the schema version inside the database so an export carries it. */
  saveSchemaVersion(version: number): Promise<void>;
  /** Consistent snapshot of the whole database as raw .db bytes. */
  serializeDatabase(): Uint8Array;
  /** Opens a backup in memory and reports what it holds. Throws if it isn't a database. */
  inspectBackup(bytes: Uint8Array): BackupInfo;
  /** Replaces every table and row with the backup's, then applies any migrations it lacks. */
  restoreDatabase(bytes: Uint8Array): Promise<void>;
}

function withBackup<T>(bytes: Uint8Array, read: (backup: SQLiteDatabase) => T): T {
  const backup = deserializeDatabaseSync(bytes);
  try {
    return read(backup);
  } finally {
    backup.closeSync();
  }
}

export const sqliteBackupRepository: BackupRepository = {
  getSchemaVersion: () => journal.entries.length,

  getLatestMigrationMillis: () => Math.max(...journal.entries.map((e) => e.when)),

  async saveSchemaVersion(version) {
    const now = nowIso();
    await db
      .insert(coreSetting)
      .values({
        ...newRowBase(),
        settingKey: SCHEMA_VERSION_KEY,
        settingValue: String(version),
      })
      .onConflictDoUpdate({
        target: coreSetting.settingKey,
        set: { settingValue: String(version), modifiedDate: now },
      });
  },

  // serializeSync includes pending WAL content, so the copy is complete.
  serializeDatabase: () => sqlite.serializeSync(),

  inspectBackup: (bytes) =>
    withBackup(bytes, (backup) => {
      const check = backup.getFirstSync<{ quick_check: string }>('PRAGMA quick_check');
      const tables = backup
        .getAllSync<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table'")
        .map((t) => t.name);
      const isHomebase = tables.includes('Core_Setting') && tables.includes('__drizzle_migrations');
      const last = isHomebase
        ? backup.getFirstSync<{ last: number | null }>(
            'SELECT MAX(created_at) AS last FROM __drizzle_migrations',
          )
        : null;
      return {
        isHomebase,
        intact: check?.quick_check === 'ok',
        lastMigrationMillis: last?.last == null ? null : Number(last.last),
      };
    }),

  async restoreDatabase(bytes) {
    const backup = deserializeDatabaseSync(bytes);
    try {
      // Copies every page of the backup over the live database in one step.
      await backupDatabaseAsync({ sourceDatabase: backup, destDatabase: sqlite });
    } finally {
      backup.closeSync();
    }
    // Only the migrations the backup is missing run (Drizzle compares timestamps).
    await migrate(db, migrations);
  },
};
