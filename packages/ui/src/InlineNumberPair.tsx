import { Fragment, type ReactNode } from 'react';
import { cn } from './cn';
import { FieldHeader } from './FieldHeader';
import { SettingRow } from './SettingRow';

export type InlineNumberPairProps = {
  label: string;
  children: [ReactNode, ReactNode];
  /** Stacked fields fill their column in a multi-property grid. */
  layout?: 'inline' | 'stacked';
  /** Actions aligned to the right of the stacked field heading. */
  headerActions?: ReactNode;
  /** Optional adjacent action (for example, reset both coordinates). */
  trailingAction?: ReactNode;
} & (
  | { separator: string; axisLabels?: never }
  | { axisLabels: readonly [string, string]; separator?: never }
);

/**
 * Two independently editable values sharing one quiet, responsive surface.
 *
 * Use a separator for ranges/dimensions, or axisLabels for coordinate pairs.
 * The children own numeric constraints, editing, scrubbing, and accessible names.
 */
export function InlineNumberPair({
  label,
  separator,
  axisLabels,
  children,
  trailingAction,
  headerActions,
  layout = 'inline',
}: InlineNumberPairProps) {
  const hasAxes = axisLabels !== undefined;

  const surface = (
    <div
      className={cn(
        'bb-inline-number-pair__surface max-w-full items-center rounded-lg bg-white/[0.055] p-0.5',
        hasAxes
          ? 'bb-inline-number-pair--axes flex w-[228px] gap-1'
          : 'grid w-[182px] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-1',
        layout === 'stacked' && 'w-full min-w-0 flex-1',
      )}
    >
      {hasAxes ? (
        <>
          {children.map((child, index) => (
            <Fragment key={index}>
              {index > 0 ? (
                <span aria-hidden="true" className="h-4 w-px shrink-0 bg-white/[0.12]" />
              ) : null}
              <div className="flex min-w-0 flex-1 items-center gap-1">
                <span aria-hidden="true" className="shrink-0 pl-1 text-[10px] text-gray-500">
                  {axisLabels[index]}
                </span>
                <div className="min-w-0 flex-1">{child}</div>
              </div>
            </Fragment>
          ))}
        </>
      ) : (
        <>
          <div className="min-w-0">{children[0]}</div>
          <span
            aria-hidden="true"
            className="select-none text-xs font-medium leading-none text-gray-500"
          >
            {separator}
          </span>
          <div className="min-w-0">{children[1]}</div>
        </>
      )}
    </div>
  );

  const control = trailingAction ? (
    <div className="flex min-w-0 max-w-full items-center gap-1">
      {surface}
      {trailingAction}
    </div>
  ) : (
    surface
  );

  if (layout === 'stacked') {
    return (
      <div className="bb-inline-number-pair min-w-0 space-y-1.5" data-layout="stacked">
        <FieldHeader label={label} actions={headerActions} />
        {control}
      </div>
    );
  }

  return (
    <SettingRow label={label} layout="wrap" className="bb-inline-number-pair">
      {control}
    </SettingRow>
  );
}

export interface InlineDimensionPairProps {
  'aria-label'?: string;
  children: [ReactNode, ReactNode];
  trailingAction?: ReactNode;
}

/** A centered W × H pair on one recessed surface, with a trailing swap action. */
export function InlineDimensionPair({
  children,
  trailingAction,
  'aria-label': ariaLabel = 'Dimensions',
}: InlineDimensionPairProps) {
  return (
    <div className="flex min-w-0 items-center gap-2" role="group" aria-label={ariaLabel}>
      <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_1rem_minmax(0,1fr)] items-center rounded-lg bg-white/[0.055] p-0.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.065)]">
        {children.map((child, index) => (
          <Fragment key={index}>
            {index > 0 ? (
              <span aria-hidden="true" className="select-none text-center text-xs text-gray-500">
                ×
              </span>
            ) : null}
            <div className="grid min-w-0 grid-cols-[1rem_minmax(0,1fr)_1rem] items-center">
              <span aria-hidden="true" className="pl-1 text-[9px] text-gray-500">
                {index === 0 ? 'W' : 'H'}
              </span>
              <div className="min-w-0">{child}</div>
              <span aria-hidden="true" />
            </div>
          </Fragment>
        ))}
      </div>
      {trailingAction}
    </div>
  );
}
