import { useId, useState, type ReactNode } from 'react';
import { Popover } from './Popover';
import { cn } from './cn';
import { VisualHint } from './VisualHint';

export interface InspectorInfoPopoverProps {
  label: string;
  /** Optional read-only visual explanation; the text remains the accessible source of truth. */
  visual?: ReactNode;
  /** Align the popup with the leading or trailing edge of its help trigger. */
  align?: 'start' | 'center' | 'end';
  children: ReactNode;
}

/** Inspector help beside a property label; explanation stays out of the default layout. */
export function InspectorInfoPopover({
  label,
  visual,
  align = 'start',
  children,
}: InspectorInfoPopoverProps) {
  const [open, setOpen] = useState(false);
  const popupId = useId();
  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      popupId={popupId}
      popupLabel={`About ${label}`}
      side="top"
      align={align}
      className={cn(
        visual != null ? 'w-80' : 'w-64',
        'max-w-[calc(100vw-1rem)] max-h-[min(70dvh,var(--available-height,70dvh))] overflow-y-auto overscroll-contain p-3',
      )}
      trigger={
        <button
          type="button"
          aria-label={`About ${label}`}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? popupId : undefined}
          title={`About ${label}`}
          className="inline-flex h-5 w-5 shrink-0 appearance-none items-center justify-center rounded-full border-0 bg-transparent p-0 text-gray-500 hover:text-gray-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-300/40"
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5 shrink-0">
            <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.3" />
            <path
              d="M8 7v3.5M8 5.1v.1"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
      }
    >
      <div className="space-y-2 text-[11px] leading-relaxed text-gray-200">
        {visual != null && (
          <>
            <div className="text-xs font-semibold text-gray-100">{label}</div>
            <VisualHint>{visual}</VisualHint>
          </>
        )}
        {children}
      </div>
    </Popover>
  );
}
