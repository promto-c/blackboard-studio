import { useId, type ReactNode } from 'react';
import * as Icons from '@bb-studio/icons';
import { ActionGroup } from './ActionGroup';
import { BadgeButton } from './Badge';
import { cn } from './cn';
import type { FeedbackTone } from './feedbackTone';
import { SettingRow } from './SettingRow';

export interface ExpandableActionSectionProps {
  title: string;
  /** Accessible action-group label, distinct from the visible section title. */
  actionGroupLabel: string;
  /** Used for the expand/collapse buttons' accessible names. */
  disclosureLabel: string;
  /** The compact primary action; execution stays with the consuming node. */
  action: ReactNode;
  /** Optional configuration control beside the disclosure while expanded. */
  expandedAction?: ReactNode;
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  collapseDisabled?: boolean;
  /** Tone of the collapsed action group. */
  actionTone?: FeedbackTone;
  /** Optional result/status line retained even while the settings are collapsed. */
  summary?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  /** Elevated decoration extends into the parent gutter without indenting content. */
  appearance?: 'inline' | 'elevated';
}

/**
 * Inline inspector action with expandable settings and results.
 * Owns presentation and disclosure only; callers own execution, progress, and results.
 */
export function ExpandableActionSection({
  title,
  actionGroupLabel,
  disclosureLabel,
  action,
  expandedAction,
  expanded,
  onExpandedChange,
  collapseDisabled = false,
  actionTone = 'accent',
  summary,
  children,
  className,
  contentClassName,
  appearance = 'inline',
}: ExpandableActionSectionProps) {
  const contentId = useId();
  const elevated = appearance === 'elevated';
  // Content inherits the parent property gutter. Only the decorative surface bleeds outward.
  const bottomPadding = elevated ? 'pb-2.5' : 'pb-3';

  return (
    <div className={cn('bb-expandable-action-section relative isolate min-w-0 w-full', className)}>
      {/* Surface styling is decorative: its border reset must never alter header geometry. */}
      {elevated && expanded && (
        <div
          aria-hidden="true"
          className="bb-expandable-action-section__surface bb-elevated-surface bb-elevated-surface--subtle pointer-events-none absolute -z-10 rounded-lg"
        />
      )}
      <SettingRow
        label={title}
        layout="wrap"
        className={cn(
          'bb-expandable-action-section__header transition-colors hover:bg-white/[0.04]',
          elevated && 'rounded-lg',
        )}
      >
        <div className="flex min-w-0 max-w-full items-center gap-1">
          {expanded && expandedAction}
          <ActionGroup
            aria-label={actionGroupLabel}
            variant={expanded ? 'flat' : 'soft'}
            tone={expanded ? 'neutral' : actionTone}
            size="md"
            layout={expanded ? 'compact' : 'split'}
            className={cn('min-w-0 max-w-full', expanded && '!bg-transparent')}
          >
            {!expanded && action}
            <BadgeButton
              variant="ghost"
              tone={expanded ? 'neutral' : actionTone}
              size="md"
              aria-label={`${expanded ? 'Collapse' : 'Expand'} ${disclosureLabel}`}
              aria-expanded={expanded}
              aria-controls={contentId}
              title={
                expanded
                  ? collapseDisabled
                    ? 'Action in progress'
                    : `Collapse ${disclosureLabel}`
                  : `Configure ${disclosureLabel}`
              }
              disabled={expanded && collapseDisabled}
              onClick={() => onExpandedChange(!expanded)}
            >
              <Icons.ChevronDown
                className={cn('h-3 w-3', expanded && 'rotate-180 text-gray-400')}
                aria-hidden="true"
              />
            </BadgeButton>
          </ActionGroup>
        </div>
      </SettingRow>
      {!expanded && summary ? <div className={bottomPadding}>{summary}</div> : null}
      <div
        id={contentId}
        aria-hidden={!expanded}
        inert={!expanded}
        className={cn(
          'grid min-w-0 transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none',
          expanded
            ? 'grid-rows-[1fr] opacity-100'
            : 'pointer-events-none grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className={cn('space-y-3', bottomPadding, contentClassName)}>{children}</div>
        </div>
      </div>
    </div>
  );
}
