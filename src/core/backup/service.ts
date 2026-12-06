// Plain TypeScript: no React, Expo or database imports.
import type { BackupInfo, BackupRepository } from './repository';

export type BackupExport = {
  fileName: string;
  bytes: Uint8Array;
  schemaVersion: number;
};

const pad = (n: number) => String(n).padStart(2, '0');

export function backupFileName(date: Date): string {
  const d = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const t = `${pad(date.getHours())}${pad(date.getMinutes())}`;
  return `homebase-backup-${d}-${t}.db`;
}

// Every SQLite file starts with this 16-byte header.
const SQLITE_HEADER = 'SQLite format 3\u0000';

export function isSqliteFile(bytes: Uint8Array): boolean {
  if (bytes.length < SQLITE_HEADER.length) return false;
  for (let i = 0; i < SQLITE_HEADER.length; i++) {
    if (bytes[i] !== SQLITE_HEADER.charCodeAt(i)) return false;
  }
  return true;
}

/** Why a backup can't be restored, or null when it can. */
export function backupProblem(info: BackupInfo, appLatestMigrationMillis: number): string | null {
  if (!info.isHomebase) return 'This file is not a Homebase backup.';
  if (!info.intact) return 'This backup is damaged and cannot be restored.';
  if (info.lastMigrationMillis !== null && info.lastMigrationMillis > appLatestMigrationMillis) {
    return 'This backup was made by a newer version of Homebase. Update the app first.';
  }
  return null;
}

const NOT_A_BACKUP = 'This file is not a Homebase backup.';

export function createBackupService(repo: BackupRepository, now: () => Date = () => new Date()) {
  /** Throws with a readable message if the file can't be restored. */
  function checkBackup(bytes: Uint8Array): void {
    if (!isSqliteFile(bytes)) throw new Error(NOT_A_BACKUP);
    let info: BackupInfo;
    try {
      info = repo.inspectBackup(bytes);
    } catch {
      throw new Error(NOT_A_BACKUP);
    }
    const problem = backupProblem(info, repo.getLatestMigrationMillis());
    if (problem) throw new Error(problem);
  }

  return {
    /** Stamps the schema version into the database, then snapshots it. */
    async createExport(): Promise<BackupExport> {
      const schemaVersion = repo.getSchemaVersion();
      await repo.saveSchemaVersion(schemaVersion);
      return {
        fileName: backupFileName(now()),
        bytes: repo.serializeDatabase(),
        schemaVersion,
      };
    },

    checkBackup,

    /** Checks the file again, then replaces all data with it. */
    async restore(bytes: Uint8Array): Promise<void> {
      checkBackup(bytes);
      await repo.restoreDatabase(bytes);
    },
  };
}
