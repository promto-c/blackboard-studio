import React from 'react';
import { ScrollArea } from './ScrollArea';
import { useNativeFormReset } from './useNativeFormReset';
import { RECESSED_MULTILINE_SURFACE_CLASS } from './controlInputStyles';
import { cn } from './cn';

const clampHeight = (value: number, minHeight: number, maxHeight: number) =>
  Math.min(maxHeight, Math.max(minHeight, value));

export interface ResizableTextAreaProps extends Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  'className' | 'defaultValue' | 'onChange' | 'style' | 'value'
> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onChange?: React.ChangeEventHandler<HTMLTextAreaElement>;
  className?: string;
  style?: React.CSSProperties;
  rootClassName?: string;
  viewportClassName?: string;
  minHeight?: number;
  maxHeight?: number;
  defaultHeight?: number;
  resizeStep?: number;
  resizeLabel?: string;
  onHeightChange?: (height: number) => void;
  onHeightCommit?: (height: number) => void;
}

/**
 * A native textarea that grows with content, scrolls within a resizable viewport, and exposes an
 * accessible keyboard/pointer resize control. The forwarded ref and ordinary native props target the
 * textarea.
 */
export const ResizableTextArea = React.forwardRef<HTMLTextAreaElement, ResizableTextAreaProps>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      onChange,
      className,
      style,
      rootClassName,
      viewportClassName,
      minHeight = 36,
      maxHeight = 280,
      defaultHeight = 176,
      resizeStep = 12,
      resizeLabel = 'Resize text area',
      onHeightChange,
      onHeightCommit,
      disabled = false,
      ...textareaProps
    },
    forwardedRef,
  ) => {
    const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
    const dragStartRef = React.useRef<{ height: number; y: number } | null>(null);
    const [contentHeight, setContentHeight] = React.useState(minHeight);
    const [visibleHeight, setVisibleHeight] = React.useState(() =>
      clampHeight(defaultHeight, minHeight, maxHeight),
    );
    const [isDragging, setIsDragging] = React.useState(false);
    const latestHeightRef = React.useRef(visibleHeight);

    const setTextareaRef = React.useCallback(
      (node: HTMLTextAreaElement | null) => {
        textareaRef.current = node;
        if (typeof forwardedRef === 'function') forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef],
    );

    const measureContentHeight = React.useCallback(() => {
      const textarea = textareaRef.current;
      if (!textarea) return;

      textarea.style.height = 'auto';
      const nextHeight = Math.max(minHeight, textarea.scrollHeight);
      textarea.style.height = `${nextHeight}px`;
      setContentHeight((current) => (Math.abs(current - nextHeight) < 1 ? current : nextHeight));
    }, [minHeight]);

    React.useLayoutEffect(() => {
      measureContentHeight();
    }, [measureContentHeight, value, defaultValue]);

    const getTextarea = React.useCallback(() => textareaRef.current, []);
    useNativeFormReset(
      getTextarea,
      value === undefined ? measureContentHeight : undefined,
      textareaProps.form,
    );

    React.useEffect(() => {
      const nextHeight = clampHeight(latestHeightRef.current, minHeight, maxHeight);
      latestHeightRef.current = nextHeight;
      setVisibleHeight(nextHeight);
    }, [maxHeight, minHeight]);

    React.useEffect(() => {
      const textarea = textareaRef.current;
      if (!textarea) return;
      const handleWheel = (event: WheelEvent) => event.stopPropagation();
      textarea.addEventListener('wheel', handleWheel);
      return () => textarea.removeEventListener('wheel', handleWheel);
    }, []);

    const applyHeight = (nextHeight: number) => {
      const resolvedHeight = clampHeight(nextHeight, minHeight, maxHeight);
      if (Object.is(resolvedHeight, latestHeightRef.current)) return resolvedHeight;
      latestHeightRef.current = resolvedHeight;
      setVisibleHeight(resolvedHeight);
      onHeightChange?.(resolvedHeight);
      return resolvedHeight;
    };

    const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChange?.(event);
      if (!event.defaultPrevented) onValueChange?.(event.currentTarget.value);
      measureContentHeight();
    };

    const handleResizePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
      if (disabled || event.button !== 0) return;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      dragStartRef.current = {
        height: latestHeightRef.current,
        y: event.clientY,
      };
      setIsDragging(true);
    };

    const handleResizePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
      const dragStart = dragStartRef.current;
      if (!dragStart || disabled) return;
      applyHeight(dragStart.height + event.clientY - dragStart.y);
    };

    const handleResizePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
      if (!dragStartRef.current) return;
      dragStartRef.current = null;
      setIsDragging(false);
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      onHeightCommit?.(latestHeightRef.current);
    };

    const handleResizeKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (disabled) return;
      const step = event.shiftKey ? resizeStep * 4 : resizeStep;
      const nextHeight =
        event.key === 'ArrowDown'
          ? latestHeightRef.current + step
          : event.key === 'ArrowUp'
            ? latestHeightRef.current - step
            : event.key === 'Home'
              ? minHeight
              : event.key === 'End'
                ? maxHeight
                : null;
      if (nextHeight === null) return;

      event.preventDefault();
      const resolvedHeight = applyHeight(nextHeight);
      onHeightCommit?.(resolvedHeight);
    };

    return (
      <div
        data-disabled={disabled ? '' : undefined}
        data-dragging={isDragging ? '' : undefined}
        className={cn('relative transition', RECESSED_MULTILINE_SURFACE_CLASS, rootClassName)}
      >
        <ScrollArea
          axis="y"
          viewportClassName={cn('rounded-[8px]', viewportClassName)}
          viewportStyle={{ maxHeight: visibleHeight, minHeight }}
        >
          <textarea
            {...textareaProps}
            ref={setTextareaRef}
            value={value}
            defaultValue={defaultValue}
            disabled={disabled}
            onChange={handleChange}
            style={{ ...style, height: contentHeight }}
            className={cn(
              'block min-h-9 w-full resize-none overflow-hidden bg-transparent px-2.5 py-2 pb-6 pr-6 text-xs leading-5 text-gray-200 outline-none placeholder:text-gray-500 disabled:cursor-not-allowed disabled:opacity-55',
              className,
            )}
          />
        </ScrollArea>
        <div
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-disabled={disabled || undefined}
          aria-label={resizeLabel}
          aria-orientation="vertical"
          aria-valuemin={minHeight}
          aria-valuemax={maxHeight}
          aria-valuenow={Math.round(visibleHeight)}
          title={resizeLabel}
          onPointerDown={handleResizePointerDown}
          onPointerMove={handleResizePointerMove}
          onPointerUp={handleResizePointerEnd}
          onPointerCancel={handleResizePointerEnd}
          onKeyDown={handleResizeKeyDown}
          className="absolute bottom-0 right-0 h-5 w-5 cursor-nwse-resize touch-none select-none rounded-br-[8px] opacity-55 transition hover:opacity-100 focus:outline-none focus-visible:ring-1 focus-visible:ring-primary-400/20 aria-disabled:cursor-not-allowed aria-disabled:opacity-25"
        >
          <span className="absolute bottom-1 right-1 h-2.5 w-2.5 rounded-br-md border-b border-r border-white/25" />
          <span className="absolute bottom-1.5 right-1.5 h-1.5 w-1.5 rounded-br border-b border-r border-white/20" />
        </div>
      </div>
    );
  },
);

ResizableTextArea.displayName = 'ResizableTextArea';
