/** Shared stacking layers for portalled transient UI. */
export const POPUP_LAYER_CLASS = 'z-[var(--bb-z-index-popup)]';
export const TOOLTIP_LAYER_CLASS = 'z-[var(--bb-z-index-tooltip)]';
/** App-wide decisions stay above editor modals, popovers, and tooltips. */
export const APP_DIALOG_LAYER_CLASS = 'z-[var(--bb-z-index-app-dialog)]';

/**
 * Marks interactive UI rendered outside its logical React parent with a portal.
 * Native click-away handlers should treat these surfaces as part of the active
 * interaction scope instead of relying only on DOM containment.
 */
export const PORTALLED_INTERACTION_CLASS = 'bb-portalled-interaction';

export function isPortalledInteractionTarget(target: EventTarget | null): boolean {
  if (typeof Element === 'undefined' || typeof Node === 'undefined' || !(target instanceof Node)) {
    return false;
  }
  const element = target instanceof Element ? target : target.parentElement;
  return element?.closest(`.${PORTALLED_INTERACTION_CLASS}`) !== null;
}
