import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

type LoadState<T> = { data: T | undefined; loading: boolean; error: string | undefined };

// Loads data when the screen is focused (and again every time it regains focus,
// since tab screens stay mounted), so lists show recipes saved elsewhere.
// `load` must have a stable identity (module-level or useCallback).
export function useLoaded<T>(load: () => Promise<T>) {
  const [state, setState] = useState<LoadState<T>>({
    data: undefined,
    loading: true,
    error: undefined,
  });

  const reload = useCallback(async () => {
    try {
      setState({ data: await load(), loading: false, error: undefined });
    } catch (e) {
      // Keep any data already shown; the screen displays the error.
      setState((prev) => ({
        ...prev,
        loading: false,
        error: e instanceof Error ? e.message : String(e),
      }));
    }
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  return { ...state, reload };
}
