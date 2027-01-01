import React from 'react';
import { Field as FieldPrimitive } from '@base-ui/react/field';
import { cn } from './cn';
import { FIELD_HEADING_DESCRIPTION_CLASS, FIELD_HEADING_LABEL_CLASS } from './fieldHeadingStyles';

type BaseFieldRootProps = React.ComponentPropsWithoutRef<typeof FieldPrimitive.Root>;

export interface FieldProps extends Omit<BaseFieldRootProps, 'children' | 'className'> {
  /** The field's accessible label. */
  label?: React.ReactNode;
  /** Supporting text that is automatically associated with the field control. */
  description?: React.ReactNode;
  /** Optional controls rendered beside the label and description. */
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/**
 * General field composition for Base UI-aware controls such as TextInput.
 *
 * @example
 * ```tsx
 * <Field label="Project name" description="Shown in the project browser">
 *   <TextInput value={name} onValueChange={setName} />
 * </Field>
 * ```
 */
export const Field = React.forwardRef<HTMLDivElement, FieldProps>(
  ({ label, description, actions, children, className, ...rootProps }, ref) => {
    const hasLabel = label !== undefined && label !== null;
    const hasDescription = description !== undefined && description !== null;
    const hasHeader = hasLabel || hasDescription || actions;
    const descriptionTitle = typeof description === 'string' ? description : undefined;
    const labelTitle = typeof label === 'string' ? label : undefined;

    return (
      <FieldPrimitive.Root {...rootProps} ref={ref} className={cn('space-y-1.5', className)}>
        {hasHeader ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              {hasLabel ? (
                <FieldPrimitive.Label className={FIELD_HEADING_LABEL_CLASS} title={labelTitle}>
                  {label}
                </FieldPrimitive.Label>
              ) : null}
              {hasDescription ? (
                <FieldPrimitive.Description
                  title={descriptionTitle}
                  className={FIELD_HEADING_DESCRIPTION_CLASS}
                >
                  {description}
                </FieldPrimitive.Description>
              ) : null}
            </div>
            {actions ? <div className="flex shrink-0 items-center gap-1.5">{actions}</div> : null}
          </div>
        ) : null}
        {children}
      </FieldPrimitive.Root>
    );
  },
);

Field.displayName = 'Field';
