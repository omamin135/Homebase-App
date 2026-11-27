import { atom, useSetAtom } from 'jotai';
import { useCallback } from 'react';

export type SnackbarVariant = 'error' | 'success';
export type SnackbarOptions = {
  /** Skip the auto-dismiss timer: the message stays until tapped, dismissed in code or replaced. */
  persist?: boolean;
};
export type SnackbarMessage = {
  id: number;
  message: string;
  variant: SnackbarVariant;
  persist: boolean;
};

// UI state only: the message currently shown (or null). Read by SnackbarHost.
export const snackbarAtom = atom<SnackbarMessage | null>(null);

let nextId = 1;

// Call showError / showSuccess from any component or hook below <Providers>.
// A new message replaces the one currently showing and restarts the timer.
// Pass { persist: true } to keep a message up until the user taps it.
export function useSnackbar() {
  const set = useSetAtom(snackbarAtom);
  const show = useCallback(
    (message: string, variant: SnackbarVariant, options?: SnackbarOptions) =>
      set({ id: nextId++, message, variant, persist: !!options?.persist }),
    [set],
  );
  const showError = useCallback(
    (message: string, options?: SnackbarOptions) => show(message, 'error', options),
    [show],
  );
  const showSuccess = useCallback(
    (message: string, options?: SnackbarOptions) => show(message, 'success', options),
    [show],
  );
  const dismiss = useCallback(() => set(null), [set]);
  return { showError, showSuccess, dismiss };
}
