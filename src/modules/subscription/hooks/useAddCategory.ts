import { useCallback, useState } from 'react';
import { useSnackbar } from '../../../core/ui/components/snackbar/useSnackbar';
import type { Category } from '../types';
import { subscriptionService } from './subscriptionService';

/** Adds a category (or finds one with the same name). Resolves to it, or null after a snackbar says why it failed. */
export function useAddCategory() {
  const [adding, setAdding] = useState(false);
  const { showError } = useSnackbar();

  const add = useCallback(
    async (name: string): Promise<Category | null> => {
      setAdding(true);
      try {
        return await subscriptionService.addCategory(name);
      } catch (e) {
        showError(`Could not add the category. ${e instanceof Error ? e.message : String(e)}`);
        return null;
      } finally {
        setAdding(false);
      }
    },
    [showError],
  );

  return { add, adding };
}
