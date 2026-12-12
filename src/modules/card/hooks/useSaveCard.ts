import { File } from 'expo-file-system';
import { useCallback, useState } from 'react';
import { useSnackbar } from '../../../core/ui/components/snackbar/useSnackbar';
import type { CardFormValues, ImageChange, SaveCardResult } from '../types';
import { cardService } from './cardService';
import type { PhotoState } from './photo';

export type SaveOutcome = SaveCardResult | { status: 'failed' };

// A saved photo is kept, a new scan is read in, and no photo removes any saved one.
async function toImageChange(photo: PhotoState): Promise<ImageChange> {
  if (photo === null) return null;
  if (photo.kind === 'saved') return 'keep';
  return new File(photo.uri).bytes();
}

/**
 * Saves the form and its photos. Resolves to `saved` (with the card Id),
 * `invalid` (inline field errors to show) or `failed` (a snackbar has said why).
 */
export function useSaveCard() {
  const [saving, setSaving] = useState(false);
  const { showError, showSuccess } = useSnackbar();

  const save = useCallback(
    async (
      form: CardFormValues,
      photos: { front: PhotoState; back: PhotoState },
      id?: string,
    ): Promise<SaveOutcome> => {
      setSaving(true);
      try {
        const images = { front: await toImageChange(photos.front), back: await toImageChange(photos.back) };
        const result = await cardService.saveCard(form, images, id);
        if (result.status === 'saved') showSuccess('Card saved');
        return result;
      } catch (e) {
        showError(`Could not save the card. ${e instanceof Error ? e.message : String(e)}`, { persist: true });
        return { status: 'failed' };
      } finally {
        setSaving(false);
      }
    },
    [showError, showSuccess],
  );

  return { save, saving };
}
