import React from 'react';
import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';
import { cn } from './cn';
import { TOOLTIP_LAYER_CLASS } from './layerClasses';

export { TOOLTIP_LAYER_CLASS } from './layerClasses';
export const TOOLTIP_SURFACE_CLASS =
  'max-w-[min(34rem,calc(100vw-1rem))] rounded-xl border border-white/15 bg-gradient-to-b from-gray-800/95 to-gray-950/95 px-3 py-2 text-[11px] leading-relaxed text-gray-100 shadow-[0_18px_40px_rgba(0,0,0,0.5)] ring-1 ring-inset ring-white/10 backdrop-blur-xl';
export const TOOLTIP_ARROW_CLASS = 'h-2 w-2 rotate-45 border border-white/15 bg-gray-900';

export interface TooltipProps {
  children: React.ReactElement;
  content: React.ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  sideOffset?: number;
  alignOffset?: number;
  delay?: number;
  closeDelay?: number;
  disabled?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

export function Tooltip({
  children,
  content,
  side = 'top',
  align = 'center',
  sideOffset = 8,
  alignOffset = 0,
  delay = 600,
  closeDelay = 0,
  disabled = false,
  open,
  defaultOpen,
  onOpenChange,
  className,
}: TooltipProps) {
  const triggerId = React.useId();
  const tooltipId = React.useId();

  return (
    <TooltipPrimitive.Root
      open={open}
      defaultOpen={defaultOpen}
      triggerId={open !== undefined ? triggerId : undefined}
      defaultTriggerId={defaultOpen ? triggerId : undefined}
      onOpenChange={(nextOpen) => onOpenChange?.(nextOpen)}
      disabled={disabled}
    >
      <TooltipPrimitive.Trigger
        render={children}
        id={triggerId}
        aria-describedby={tooltipId}
        delay={delay}
        closeDelay={closeDelay}
        disabled={disabled}
      />
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner
          side={side}
          align={align}
          sideOffset={sideOffset}
          alignOffset={alignOffset}
          collisionPadding={8}
          positionMethod="fixed"
          className={TOOLTIP_LAYER_CLASS}
        >
          <TooltipPrimitive.Popup
            id={tooltipId}
            role="tooltip"
            className={cn(TOOLTIP_SURFACE_CLASS, 'animate-[fadeIn_120ms_ease-out]', className)}
          >
            {content}
            <TooltipPrimitive.Arrow
              className={cn(
                TOOLTIP_ARROW_CLASS,
                'data-[side=bottom]:border-b-0 data-[side=bottom]:border-r-0 data-[side=top]:border-l-0 data-[side=top]:border-t-0 data-[side=left]:border-b-0 data-[side=left]:border-l-0 data-[side=right]:border-r-0 data-[side=right]:border-t-0',
              )}
            />
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}
