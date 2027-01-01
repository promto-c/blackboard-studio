import React from 'react';
import { BadgeButton } from './Badge';
import { Dialog } from './Dialog';
import type { DialogLayer } from './Dialog';
import type { InlineNoticeTone } from './InlineNotice';

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description?: string;
  tone?: InlineNoticeTone;
  confirmLabel?: string;
  layer?: DialogLayer;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Confirm a user-requested operation; approval is never the dismissal default. */
export function ConfirmDialog({
  open,
  title,
  description,
  tone = 'warning',
  confirmLabel = 'Confirm',
  layer = 'default',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const cancelRef = React.useRef<HTMLButtonElement>(null);

  return (
    <Dialog
      open={open}
      layer={layer}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onCancel();
      }}
      title={title}
      description={description}
      initialFocus={() => cancelRef.current}
      showClose={false}
      headerClassName="mb-0"
      titleClassName="text-base leading-6"
      descriptionClassName="mt-2 text-xs leading-5 text-gray-400"
      className="max-w-md"
    >
      <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
        <BadgeButton ref={cancelRef} type="button" variant="ghost" size="lg" onClick={onCancel}>
          Cancel
        </BadgeButton>
        <BadgeButton
          type="button"
          tone={tone === 'error' ? 'error' : 'warning'}
          size="lg"
          onClick={onConfirm}
        >
          {confirmLabel}
        </BadgeButton>
      </div>
    </Dialog>
  );
}
