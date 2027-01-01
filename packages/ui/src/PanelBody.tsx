import type { ReactNode } from 'react';
import { ScrollArea } from './ScrollArea';

export interface PanelBodyProps {
  children: ReactNode;
  contentClassName?: string;
}

export const PANEL_SHELL_CLASS = 'bb-panel';
export const PANEL_HEADER_CLASS = 'bb-panel-header';
export const PANEL_HEADER_BETWEEN_CLASS = `${PANEL_HEADER_CLASS} bb-panel-header-between`;

/** Shared scroll body for workspace panels. */
export function PanelBody({ children, contentClassName = 'bb-panel-body' }: PanelBodyProps) {
  return (
    <ScrollArea fill axis="y" contentClassName={contentClassName} scrollbarCrossAxisInset={1}>
      {children}
    </ScrollArea>
  );
}

export const PANEL_ISLAND_CLASS =
  'bb-elevated-surface bb-elevated-surface--subtle bb-elevated-surface--opaque bb-panel-island';

/** A thin island rim surrounding a separately clipped viewport. */
export const PANEL_VIEWPORT_INSET_CLASS = 'bb-panel-viewport-inset';
export const PANEL_VIEWPORT_CLASS = 'bb-panel-viewport';

/** Seamless document header on the workspace canvas. */
export const WORKSPACE_HEADER_CLASS = 'bb-workspace-header';
