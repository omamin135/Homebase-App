import { useCallback, useState } from 'react';
import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { sqliteBackupRepository } from '../repository';
import { createBackupService } from '../service';

const backupService = createBackupService(sqliteBackupRepository);

const MIME_TYPE = 'application/octet-stream';

type ExportState = {
  status: 'idle' | 'working' | 'done' | 'error';
  /** File name when done, error text when failed. */
  message?: string;
  /** How the last export finished. */
  savedTo?: 'device' | 'share';
};

// The folder picker rejects with this when the user backs out of it.
function isPickerCancel(e: unknown): boolean {
  const code = (e as { code?: unknown } | null)?.code;
  return code === 'ERR_PICKER_CANCELLED' || (e instanceof Error && /cancel/i.test(e.message));
}

// Exports a snapshot either into a folder the user picks (Downloads, Documents...)
// or through the Android share sheet (Drive, email...).
export function useExportBackup() {
  const [state, setState] = useState<ExportState>({ status: 'idle' });

  const saveToDevice = useCallback(async () => {
    setState({ status: 'working' });
    try {
      const folder = await Directory.pickDirectoryAsync();
      const { fileName, bytes } = await backupService.createExport();
      const file = folder.createFile(fileName, MIME_TYPE);
      file.write(bytes);
      setState({ status: 'done', message: fileName, savedTo: 'device' });
    } catch (e) {
      if (isPickerCancel(e)) {
        setState({ status: 'idle' });
        return;
      }
      setState({ status: 'error', message: e instanceof Error ? e.message : String(e) });
    }
  }, []);

  const share = useCallback(async () => {
    setState({ status: 'working' });
    try {
      if (!(await Sharing.isAvailableAsync())) {
        throw new Error('Sharing is not available on this device.');
      }
      const { fileName, bytes } = await backupService.createExport();
      const file = new File(Paths.cache, fileName);
      file.create({ overwrite: true });
      file.write(bytes);
      await Sharing.shareAsync(file.uri, { mimeType: MIME_TYPE, dialogTitle: 'Export Homebase backup' });
      setState({ status: 'done', message: fileName, savedTo: 'share' });
    } catch (e) {
      setState({ status: 'error', message: e instanceof Error ? e.message : String(e) });
    }
  }, []);

  return { ...state, saveToDevice, share };
}
