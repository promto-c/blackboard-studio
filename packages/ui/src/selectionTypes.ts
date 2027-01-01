import type React from 'react';

export type SelectValue = string | number;

export interface SelectOptionAction {
  /** Accessible action name used by icon-only dropdown actions. */
  label: string;
  icon: React.ReactNode;
  /** Optional visible action content for inline lists, for example `Save local`. */
  content?: React.ReactNode;
  /** Optional resting presentation that morphs into the action on hover/focus. */
  restingIcon?: React.ReactNode;
  restingContent?: React.ReactNode;
  onSelect: () => void;
  tone?: 'neutral' | 'error';
  disabled?: boolean;
  /** Toggle-like state for actions whose action itself represents a persistent toggle. */
  pressed?: boolean;
}

export interface SelectOptionMenuAction {
  /** Visible menu label. */
  label: React.ReactNode;
  /** Optional accessible label when the visible label is not plain text. */
  accessibleLabel?: string;
  icon?: React.ReactNode;
  onSelect: () => void;
  tone?: 'neutral' | 'error';
  disabled?: boolean;
  /** Insert a separator immediately before this action. */
  separatorBefore?: boolean;
}

export interface SelectOption {
  value: SelectValue;
  label: React.ReactNode;
  icon?: React.ReactNode;
  secondaryLabel?: React.ReactNode;
  badges?: Array<React.ReactNode>;
  disabled?: boolean;
  searchText?: string;
  section?: string;
  /** Optional persistent status indicator in place of the dropdown selection check. */
  statusIndicator?: React.ReactNode;
  /** Static current-state metadata aligned to the trailing edge of a selection row. */
  trailingLabel?: React.ReactNode;
  /** Independent row action. Prefer verb-first visible content instead of repeating current state. */
  trailingAction?: SelectOptionAction;
  /**
   * Row menu actions.
   *
   * These are exposed through both the native context-menu gesture and a visible
   * vertical-dots button so pointer, touch, and keyboard users reach the same commands.
   */
  menuActions?: SelectOptionMenuAction[];
}
