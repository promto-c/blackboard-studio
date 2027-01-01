import { useEffect } from 'react';

/** Observe a successful native form reset after its default action and any cancellation. */
export function useNativeFormReset(
  getField: () => HTMLInputElement | HTMLTextAreaElement | null,
  onReset: (() => void) | undefined,
  formAssociation?: string,
) {
  useEffect(() => {
    const form = getField()?.form;
    if (!form || !onReset) return;

    let active = true;
    const reset = (event: Event) => {
      // Browser default actions may occur after a microtask checkpoint.
      setTimeout(() => {
        if (active && !event.defaultPrevented) onReset();
      }, 0);
    };
    form.addEventListener('reset', reset);
    return () => {
      active = false;
      form.removeEventListener('reset', reset);
    };
  }, [getField, onReset, formAssociation]);
}
