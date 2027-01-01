import React from 'react';
import { cn } from './cn';
import { ScrollArea } from './ScrollArea';
import { useNativeFormReset } from './useNativeFormReset';

export interface AutoTextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Minimum visible editor height in pixels. */
  minHeight?: number;
  /** Maximum visible editor height before the shared ScrollArea starts scrolling. */
  maxHeight?: number;
  rootClassName?: string;
  viewportClassName?: string;
}

/**
 * Textarea that grows with its text, then delegates scrolling to the shared overlay ScrollArea.
 * The native textarea stays fully expanded, so its browser scrollbar never appears.
 */
export const AutoTextArea = React.forwardRef<HTMLTextAreaElement, AutoTextAreaProps>(
  (
    {
      minHeight = 24,
      maxHeight = 208,
      rootClassName,
      viewportClassName,
      className,
      style,
      value,
      defaultValue,
      onChange,
      rows = 1,
      ...props
    },
    forwardedRef,
  ) => {
    const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
    const viewportRef = React.useRef<HTMLDivElement | null>(null);
    const [contentHeight, setContentHeight] = React.useState(minHeight);

    const setTextareaRef = React.useCallback(
      (element: HTMLTextAreaElement | null) => {
        textareaRef.current = element;
        if (typeof forwardedRef === 'function') forwardedRef(element);
        else if (forwardedRef) forwardedRef.current = element;
      },
      [forwardedRef],
    );

    const measureHeight = React.useCallback(() => {
      const textarea = textareaRef.current;
      if (!textarea) return;
      const viewport = viewportRef.current;
      // Measuring with `auto` temporarily collapses the content and can clamp
      // the outer scrolling viewport back to the top. Restore it after sizing.
      const previousScrollTop = viewport?.scrollTop ?? 0;
      const wasAtBottom = viewport
        ? viewport.scrollHeight - viewport.clientHeight - previousScrollTop <= 2
        : false;
      const caretAtEnd =
        document.activeElement === textarea && textarea.selectionStart === textarea.value.length;

      textarea.style.height = 'auto';
      const height = Math.max(minHeight, textarea.scrollHeight);
      textarea.style.height = `${height}px`;
      if (viewport) {
        const maxScrollTop = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
        // Follow a new line at the end, but do not pull someone reading/editing
        // an earlier part of a long prompt away from their current position.
        viewport.scrollTop =
          caretAtEnd && wasAtBottom ? maxScrollTop : Math.min(previousScrollTop, maxScrollTop);
      }
      setContentHeight((previous) => (previous === height ? previous : height));
    }, [minHeight]);

    React.useLayoutEffect(() => {
      measureHeight();
    }, [measureHeight, value, defaultValue]);

    const getTextarea = React.useCallback(() => textareaRef.current, []);
    useNativeFormReset(getTextarea, value === undefined ? measureHeight : undefined, props.form);

    // Line wrapping changes as panels resize even when the text is unchanged.
    React.useEffect(() => {
      const textarea = textareaRef.current;
      if (!textarea || typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(measureHeight);
      observer.observe(textarea);
      return () => observer.disconnect();
    }, [measureHeight]);

    return (
      <ScrollArea
        ref={viewportRef}
        axis="y"
        rootClassName={cn('min-w-0 w-full', rootClassName)}
        viewportClassName={viewportClassName}
        viewportStyle={{ minHeight, maxHeight }}
        contentClassName="min-w-0"
        scrollbarCrossAxisInset={1}
      >
        <textarea
          {...props}
          ref={setTextareaRef}
          rows={rows}
          value={value}
          defaultValue={defaultValue}
          onChange={(event) => {
            onChange?.(event);
            if (value === undefined) measureHeight();
          }}
          style={{ ...style, height: contentHeight }}
          className={cn(
            'block w-full min-w-0 resize-none overflow-hidden bg-transparent outline-none',
            className,
          )}
        />
      </ScrollArea>
    );
  },
);

AutoTextArea.displayName = 'AutoTextArea';
