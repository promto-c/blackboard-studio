import React from 'react';

export type FloatingBackdropWidth = 'full' | 'panel';

/** Internal decoration shared by floating panels and floating navigation. */
export function FloatingBackdrop() {
  return (
    <div className="bb-floating-panel-edge" aria-hidden="true">
      <span />
      <span />
      <span />
    </div>
  );
}
