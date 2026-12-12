import { useCallback } from 'react';
import { Linking } from 'react-native';
import { useSnackbar } from '../../../../core/ui/components/snackbar/useSnackbar';

/** Opens a tel:, sms:, mailto:, https: or geo: link in the app that handles it. */
export function useOpenLink() {
  const { showError } = useSnackbar();
  return useCallback(
    async (url: string) => {
      try {
        await Linking.openURL(url);
      } catch {
        showError('No app on this phone can open that.');
      }
    },
    [showError],
  );
}
