import { useCallback, useState } from 'react';
import { getDocumentAsync } from 'expo-document-picker';
import { File } from 'expo-file-system';
import { useSnackbar } from '../../ui/components/snackbar/useSnackbar';
import { sqliteBackupRepository } from '../repository';
import { createBackupService } from '../service';

const backupService = createBackupService(sqliteBackupRepository);

type Picked = { fileName: string; bytes: Uint8Array };

const message = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback);

// Pick a backup file, check it, then (after the screen confirms) replace all data with it.
export function useRestoreBackup() {
  const { showError, showSuccess } = useSnackbar();
  const [picked, setPicked] = useState<Picked | null>(null);
  const [checking, setChecking] = useState(false);
  const [restoring, setRestoring] = useState(false);

  const pickBackup = useCallback(async () => {
    setChecking(true);
    try {
      const result = await getDocumentAsync({ copyToCacheDirectory: true, type: '*/*' });
      if (result.canceled) return;
      const asset = result.assets[0];
      const bytes = new Uint8Array(await new File(asset.uri).arrayBuffer());
      backupService.checkBackup(bytes);
      setPicked({ fileName: asset.name, bytes });
    } catch (e) {
      showError(message(e, 'Could not open the backup.'));
    } finally {
      setChecking(false);
    }
  }, [showError]);

  const confirmRestore = useCallback(async () => {
    if (!picked) return;
    setRestoring(true);
    try {
      await backupService.restore(picked.bytes);
      setPicked(null);
      showSuccess('Backup restored');
    } catch (e) {
      showError(message(e, 'Could not restore the backup.'), { persist: true });
    } finally {
      setRestoring(false);
    }
  }, [picked, showError, showSuccess]);

  const cancelRestore = useCallback(() => setPicked(null), []);

  return { picked, checking, restoring, pickBackup, confirmRestore, cancelRestore };
}
