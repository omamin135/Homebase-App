import { useExportBackup } from '../../backup/hooks/useExportBackup';
import { useRestoreBackup } from '../../backup/hooks/useRestoreBackup';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Screen } from '../components/Screen';

export function SettingsScreen() {
  const { status, message, savedTo, saveToDevice, share } = useExportBackup();
  const restore = useRestoreBackup();
  const working = status === 'working';

  return (
    <Screen title="Settings">
      <Card>
        <AppText variant="sectionHeading">Backup</AppText>
        <AppText variant="supporting" tone="secondary">
          Export a copy of all your data. Save it to a folder on this phone, or share it to Drive or
          another app.
        </AppText>
        <Button
          label={working ? 'Preparing…' : 'Save to device'}
          onPress={saveToDevice}
          disabled={working}
        />
        <Button label="Share" variant="secondary" onPress={share} disabled={working} />
        {status === 'done' && (
          <AppText variant="supporting" tone="secondary">
            {savedTo === 'device' ? 'Saved' : 'Exported'} {message}
          </AppText>
        )}
        {status === 'error' && (
          <AppText variant="supporting" tone="danger">
            Export failed: {message}
          </AppText>
        )}
      </Card>

      <Card>
        <AppText variant="sectionHeading">Restore</AppText>
        <AppText variant="supporting" tone="secondary">
          Replace all data in the app with an exported backup file.
        </AppText>
        <Button
          label={restore.checking ? 'Opening…' : 'Restore from backup'}
          variant="secondary"
          onPress={restore.pickBackup}
          disabled={restore.checking || restore.restoring}
        />
      </Card>

      <ConfirmDialog
        visible={!!restore.picked}
        title="Replace all data?"
        message={
          <>
            Everything in the app will be replaced with{' '}
            <AppText tone="secondary" style={{ fontWeight: '600' }}>
              {restore.picked?.fileName}
            </AppText>
            . Anything added since that backup will be lost. This can&apos;t be undone.
          </>
        }
        confirmLabel="Restore"
        destructive
        busy={restore.restoring}
        onConfirm={restore.confirmRestore}
        onCancel={restore.cancelRestore}
      />
    </Screen>
  );
}
