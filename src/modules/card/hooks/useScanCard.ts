import { useCallback, useState } from 'react';
import { TurboModuleRegistry } from 'react-native';
import { useSnackbar } from '../../../core/ui/components/snackbar/useSnackbar';

// The scanner may return bare paths; <Image> and File want file:// URIs.
const toUri = (path: string) => (path.startsWith('/') ? `file://${path}` : path);

// The scanner package looks up its native part the moment it loads, and throws
// on an app build made before it was added (and in Expo Go). React Native treats
// an error while loading a package as fatal, even inside try/catch. So the
// package is only loaded on first use (Expo Router loads every screen at startup,
// so a top-level import would stop the whole app opening), and only after
// checking, without throwing, that the native part is in this build.
const scannerInBuild = () => TurboModuleRegistry.get('DocumentScanner') != null;
const loadScanner = () => import('react-native-document-scanner-plugin');

const OLD_BUILD =
  'Scanning needs the latest version of the app. Install a new build, then try again.';

/**
 * Opens the system document scanner, which finds the card's edges, then flattens
 * and crops it. `scan` resolves to the photo URIs (front, then back if a second
 * page was taken), or null if the user backed out or it failed (a snackbar says why).
 */
export function useScanCard() {
  const [scanning, setScanning] = useState(false);
  const { showError } = useSnackbar();

  const scan = useCallback(
    async (maxPages: 1 | 2): Promise<string[] | null> => {
      setScanning(true);
      try {
        if (!scannerInBuild()) {
          showError(OLD_BUILD, { persist: true });
          return null;
        }
        const scanner = await loadScanner();
        const result = await scanner.default.scanDocument({ maxNumDocuments: maxPages, croppedImageQuality: 85 });
        if (result.status !== scanner.ScanDocumentResponseStatus.Success) return null;
        const images = (result.scannedImages ?? []).map(toUri);
        return images.length > 0 ? images : null;
      } catch (e) {
        showError(`Could not scan the card. ${e instanceof Error ? e.message : String(e)}`);
        return null;
      } finally {
        setScanning(false);
      }
    },
    [showError],
  );

  return { scan, scanning };
}
