import React from 'react';
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { XMark } from '@bb-studio/icons';
import { IconButton } from './IconButton';
import { cn } from './cn';
import { APP_DIALOG_LAYER_CLASS, PORTALLED_INTERACTION_CLASS } from './layerClasses';

export type DialogSurface = 'default' | 'bare';
export type DialogLayout = 'default' | 'contained';
export type DialogLayer = 'default' | 'app-action';

export interface DialogProps {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
  initialFocus?: React.ComponentProps<typeof DialogPrimitive.Popup>['initialFocus'];
  closeLabel?: string;
  closeDisabled?: boolean;
  showClose?: boolean;
  showHeader?: boolean;
  surface?: DialogSurface;
  layout?: DialogLayout;
  /** App-wide decisions stay above any workspace modal that invoked them. */
  layer?: DialogLayer;
  className?: string;
  contentClassName?: string;
  descriptionClassName?: string;
  headerClassName?: string;
  headerStyle?: React.CSSProperties;
  titleClassName?: string;
  backdropClassName?: string;
  viewportClassName?: string;
  /** Disable viewport scrolling when the dialog content owns its scroll region. */
  viewportScrollable?: boolean;
}

/**
 * General-purpose modal dialog with maintained focus, dismissal, portal, and accessibility behavior.
 * Product-specific workflows should compose this control rather than importing Base UI directly.
 */
export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  headerActions,
  children,
  initialFocus,
  closeLabel = 'Close',
  closeDisabled = false,
  showClose = true,
  showHeader = true,
  surface = 'default',
  layout = 'default',
  layer = 'default',
  className,
  contentClassName,
  descriptionClassName,
  headerClassName,
  headerStyle,
  titleClassName,
  backdropClassName,
  viewportClassName,
  viewportScrollable = true,
}: DialogProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={(nextOpen) => onOpenChange?.(nextOpen)}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop
          className={cn(
            'bb-dialog-backdrop fixed inset-0 z-50 bg-black/55 backdrop-blur-sm animate-[fadeIn_150ms_ease-out]',
            layer === 'app-action' && APP_DIALOG_LAYER_CLASS,
            backdropClassName,
          )}
        />
        <DialogPrimitive.Viewport
          className={cn(
            PORTALLED_INTERACTION_CLASS,
            'bb-dialog-viewport fixed inset-0 z-50 flex items-center justify-center p-4',
            layer === 'app-action' && APP_DIALOG_LAYER_CLASS,
            viewportScrollable ? 'overflow-y-auto' : 'overflow-hidden',
            viewportClassName,
          )}
        >
          <DialogPrimitive.Popup
            aria-modal="true"
            initialFocus={initialFocus}
            className={cn(
              'bb-dialog-popup w-full',
              surface === 'default' && 'bb-dialog-popup--default max-w-xl rounded-xl p-5',
              layout === 'contained' && 'flex flex-col overflow-hidden',
              className,
            )}
          >
            {showHeader ? (
              <div
                className={cn('mb-4 flex items-start justify-between gap-3', headerClassName)}
                style={headerStyle}
              >
                <div className="min-w-0">
                  <DialogPrimitive.Title
                    className={cn('text-lg font-semibold text-white', titleClassName)}
                  >
                    {title}
                  </DialogPrimitive.Title>
                  {description !== undefined && description !== null ? (
                    <DialogPrimitive.Description
                      className={cn('mt-1 text-sm text-gray-300', descriptionClassName)}
                    >
                      {description}
                    </DialogPrimitive.Description>
                  ) : null}
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {headerActions}
                  {showClose ? (
                    <DialogPrimitive.Close
                      disabled={closeDisabled}
                      render={<IconButton icon={XMark} tooltip={closeLabel} size="lg" />}
                    />
                  ) : null}
                </div>
              </div>
            ) : (
              <>
                <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
                {description !== undefined && description !== null ? (
                  <DialogPrimitive.Description className="sr-only">
                    {description}
                  </DialogPrimitive.Description>
                ) : null}
              </>
            )}
            {layout === 'contained' || contentClassName ? (
              <div
                className={cn(
                  layout === 'contained' && 'flex min-h-0 flex-1 flex-col',
                  contentClassName,
                )}
              >
                {children}
              </div>
            ) : (
              children
            )}
          </DialogPrimitive.Popup>
        </DialogPrimitive.Viewport>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
