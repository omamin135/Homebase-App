import { useCallback, useState } from 'react';

// Which rows are ticked off. Kept in the screen only: the checklist resets
// when the recipe is opened again.
export function useChecklist() {
  const [checked, setChecked] = useState<ReadonlySet<string>>(new Set());

  const toggle = useCallback((id: string) => {
    setChecked((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  return { checked, toggle };
}
