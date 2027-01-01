import React from 'react';
import { BadgeButton } from './Badge';
import { Dialog } from './Dialog';
import type { DialogLayer } from './Dialog';
import { TextInput } from './TextInput';

export interface TextInputDialogProps {
  open: boolean;
  title: string;
  initialValue?: string;
  label?: string;
  confirmLabel?: string;
  required?: boolean;
  layer?: DialogLayer;
  onSubmit: (value: string) => void;
  onCancel: () => void;
}

/** Reusable modal text entry, distinct from cancel (null) and blank input. */
export function TextInputDialog({
  open,
  title,
  initialValue = '',
  label = 'Name',
  confirmLabel = 'Save',
  required = true,
  layer = 'default',
  onSubmit,
  onCancel,
}: TextInputDialogProps) {
  const [value, setValue] = React.useState(initialValue);
  React.useEffect(() => setValue(initialValue), [initialValue, title]);
  const valid = !required || value.trim().length > 0;
  return (
    <Dialog
      open={open}
      layer={layer}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onCancel();
      }}
      title={title}
      showClose={false}
      className="max-w-md"
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (valid) onSubmit(value);
        }}
      >
        <label className="block text-xs text-gray-300" htmlFor="bb-dialog-text-value">
          {label}
        </label>
        <TextInput
          id="bb-dialog-text-value"
          autoFocus
          className="mt-1 w-full"
          value={value}
          onValueChange={setValue}
          required={required}
        />
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <BadgeButton type="button" variant="ghost" size="lg" onClick={onCancel}>
            Cancel
          </BadgeButton>
          <BadgeButton type="submit" tone="accent" size="lg" disabled={!valid}>
            {confirmLabel}
          </BadgeButton>
        </div>
      </form>
    </Dialog>
  );
}
