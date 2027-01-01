import React, { useId } from 'react';
import { cn } from './cn';

import { FIELD_HEADING_DESCRIPTION_CLASS, FIELD_HEADING_LABEL_CLASS } from './fieldHeadingStyles';

export interface FieldHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Primary label text or node. When omitted, the description flexes to fill. */
  label?: React.ReactNode;
  /** Secondary description, shown beside or after the label. */
  description?: React.ReactNode;
  /** Actions rendered on the right side (buttons, toggles, etc.). */
  actions?: React.ReactNode;
  /** ID for the description element, for aria-describedby linkage. */
  descriptionId?: string;
  /** ID for the label element. Auto-generated if omitted. */
  labelId?: string;
  /** When set, the label is rendered as `<label htmlFor={…}>` instead of `<span>`. */
  htmlFor?: string;
}

/**
 * Shared label + description + actions header row.
 *
 * Renders a consistent two-column row used across most form-like components.
 * Left column: primary label followed by optional secondary description.
 * Descriptions yield space first; primary labels truncate only when necessary.
 * Right column: optional actions.
 *
 * @example
 * ```tsx
 * <FieldHeader
 *   label="Name"
 *   description="The display name"
 *   actions={<button type="button">Reset</button>}
 * />
 * ```
 */
export const FieldHeader = React.forwardRef<HTMLDivElement, FieldHeaderProps>(
  (
    { label, description, actions, descriptionId, labelId, className, htmlFor, ...rootProps },
    ref,
  ) => {
    const hasLabel = label !== undefined && label !== null;
    const hasDescription = description !== undefined && description !== null;
    const descriptionTitle = typeof description === 'string' ? description : undefined;
    const labelTitle = typeof label === 'string' ? label : undefined;
    const generatedLabelId = useId();
    const resolvedLabelId = labelId || generatedLabelId;

    if (!hasLabel && !hasDescription && !actions) {
      return null;
    }

    return (
      <div
        {...rootProps}
        ref={ref}
        className={cn('flex items-center justify-between gap-3', className)}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {hasLabel && htmlFor ? (
            <label
              htmlFor={htmlFor}
              id={resolvedLabelId}
              className={FIELD_HEADING_LABEL_CLASS}
              title={labelTitle}
            >
              {label}
            </label>
          ) : hasLabel ? (
            <span id={resolvedLabelId} className={FIELD_HEADING_LABEL_CLASS} title={labelTitle}>
              {label}
            </span>
          ) : null}
          {hasDescription && (
            <span
              id={descriptionId}
              title={descriptionTitle}
              className={FIELD_HEADING_DESCRIPTION_CLASS}
            >
              {description}
            </span>
          )}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-1.5">{actions}</div>}
      </div>
    );
  },
);

FieldHeader.displayName = 'FieldHeader';
