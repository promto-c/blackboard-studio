import type { ReactNode } from 'react';

export interface VisualHintProps {
  children: ReactNode;
}

/** Quiet recessed surface for read-only contextual illustrations. */
export function VisualHint({ children }: VisualHintProps) {
  return <div className="space-y-1.5 rounded-lg bg-black/20 p-2">{children}</div>;
}
