import { useCallback } from 'react';
import { useSnackbar } from '../../../core/ui/components/snackbar/useSnackbar';
import { travelService } from './travelService';
import type { ListKind } from '../types';

/**
 * Ticks a packing item or to-do off, or back on. Resolves to true when saved; on
 * failure a snackbar has said why and it resolves to false.
 */
export function useTickEntry() {
  const { showError } = useSnackbar();

  const setTicked = useCallback(
    async (kind: ListKind, id: string, ticked: boolean): Promise<boolean> => {
      try {
        await (kind === 'packing' ? travelService.setPacked(id, ticked) : travelService.setDone(id, ticked));
        return true;
      } catch (e) {
        showError(`Could not update it. ${e instanceof Error ? e.message : String(e)}`);
        return false;
      }
    },
    [showError],
  );

  return { setTicked };
}
