import React, { useCallback, useRef } from 'react';
import { Popover as PopoverPrimitive } from '@base-ui/react/popover';
import { cn } from './cn';
import { POPUP_LAYER_CLASS, PORTALLED_INTERACTION_CLASS } from './layerClasses';

export interface PopoverProps {
  trigger: React.ReactElement;
  children: React.ReactNode | ((close: () => void) => React.ReactNode);
  triggerClassName?: string;
  className?: string;
  side?: 'top' | 'bottom' | 'right';
  align?: 'start' | 'center' | 'end';
  sideOffset?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disableClickOutside?: boolean;
  initialFocus?: React.ComponentProps<typeof PopoverPrimitive.Popup>['initialFocus'];
  /** Optional accessible identity for the portalled dialog. */
  popupId?: string;
  popupLabel?: string;
}

const findFocusableTrigger = (anchor: HTMLSpanElement | null): HTMLElement | null => {
  if (!anchor) return null;
  return anchor.querySelector<HTMLElement>(
    'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
  );
};

const updateGlow = (event: React.MouseEvent<HTMLDivElement>) => {
  const element = event.currentTarget;
  const rect = element.getBoundingClientRect();
  element.style.setProperty('--glow-x', `${event.clientX - rect.left}px`);
  element.style.setProperty('--glow-y', `${event.clientY - rect.top}px`);
  element.style.setProperty('--glow-opacity', '1');
  element.style.setProperty('--glow-scale', '1');
};

const hideGlow = (event: React.MouseEvent<HTMLDivElement>) => {
  event.currentTarget.style.setProperty('--glow-opacity', '0');
  event.currentTarget.style.setProperty('--glow-scale', '0');
};

export function Popover({
  trigger,
  children,
  triggerClassName = '',
  className = 'w-48',
  side = 'bottom',
  align = 'center',
  sideOffset = 8,
  open,
  defaultOpen = false,
  onOpenChange,
  disableClickOutside = false,
  initialFocus,
  popupId,
  popupLabel,
}: PopoverProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const actionsRef = useRef<PopoverPrimitive.Root.Actions | null>(null);
  const resolvedOpen = open ?? uncontrolledOpen;

  const setOpen = useCallback(
    (nextOpen: boolean) => {
      if (open === undefined) setUncontrolledOpen(nextOpen);
      onOpenChange?.(nextOpen);
    },
    [onOpenChange, open],
  );

  const closePopover = useCallback(() => {
    if (actionsRef.current) {
      actionsRef.current.close();
    } else {
      setOpen(false);
    }
  }, [setOpen]);

  const handleOpenChange = useCallback(
    (open: boolean, eventDetails: PopoverPrimitive.Root.ChangeEventDetails) => {
      if (!open && eventDetails.reason === 'outside-press') {
        // This component uses a custom trigger wrapper instead of Base UI's
        // Trigger primitive. Its press can otherwise be mistaken for an outside
        // press, closing on pointer-down and reopening on the following click.
        // Include descendants that extend beyond the anchor's visual bounds.
        const target = eventDetails.event.target;
        if (
          (target instanceof Node && triggerRef.current?.contains(target)) ||
          disableClickOutside
        ) {
          eventDetails.cancel();
          return;
        }
      }
      setOpen(open);
    },
    [disableClickOutside, setOpen],
  );

  return (
    <PopoverPrimitive.Root
      actionsRef={actionsRef}
      open={resolvedOpen}
      onOpenChange={handleOpenChange}
    >
      <span
        ref={triggerRef}
        className={cn('bb-popover-trigger inline-flex items-stretch', triggerClassName)}
        onMouseDown={(event) => event.stopPropagation()}
        onClick={(event) => {
          event.stopPropagation();
          setOpen(!resolvedOpen);
        }}
        aria-haspopup="dialog"
        aria-expanded={resolvedOpen}
        data-state={resolvedOpen ? 'open' : 'closed'}
      >
        {trigger}
      </span>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner
          anchor={triggerRef}
          align={align}
          collisionPadding={8}
          positionMethod="fixed"
          side={side}
          sideOffset={sideOffset}
          className={cn(POPUP_LAYER_CLASS, PORTALLED_INTERACTION_CLASS)}
        >
          <PopoverPrimitive.Popup
            {...(popupId === undefined ? {} : { id: popupId })}
            {...(popupLabel === undefined ? {} : { 'aria-label': popupLabel })}
            onMouseEnter={updateGlow}
            onMouseMove={updateGlow}
            onMouseLeave={hideGlow}
            initialFocus={initialFocus}
            finalFocus={() => findFocusableTrigger(triggerRef.current)}
            className={cn(
              'bb-popover-surface interactive-glow glass-component animate-[fadeIn_100ms_ease-out] rounded-xl border border-white/10 bg-gray-900/80 p-2 shadow-2xl ring-1 ring-inset ring-white/10 backdrop-blur-xl',
              className,
            )}
          >
            {typeof children === 'function' ? children(closePopover) : children}
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
