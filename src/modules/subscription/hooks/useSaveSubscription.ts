import { useCallback, useState } from 'react';
import { useSnackbar } from '../../../core/ui/components/snackbar/useSnackbar';
import type { SaveSubscriptionResult, SubscriptionFormValues } from '../types';
import { subscriptionService, today } from './subscriptionService';

export type SaveOutcome = SaveSubscriptionResult | { status: 'failed' };

/**
 * Saves the form. Resolves to `saved` (with the Id), `invalid` (inline field
 * errors to show) or `failed` (a snackbar has said why).
 */
export function useSaveSubscription() {
  const [saving, setSaving] = useState(false);
  const { showError, showSuccess } = useSnackbar();

  const save = useCallback(
    async (form: SubscriptionFormValues, id?: string): Promise<SaveOutcome> => {
      setSaving(true);
      try {
        const result = await subscriptionService.saveSubscription(form, today(), id);
        if (result.status === 'saved') showSuccess('Subscription saved');
        return result;
      } catch (e) {
        showError(`Could not save the subscription. ${e instanceof Error ? e.message : String(e)}`, { persist: true });
        return { status: 'failed' };
      } finally {
        setSaving(false);
      }
    },
    [showError, showSuccess],
  );

  return { save, saving };
}
