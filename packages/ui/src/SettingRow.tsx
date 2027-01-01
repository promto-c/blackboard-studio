import React, { useLayoutEffect, useRef } from 'react';
import { cn } from './cn';

export interface SettingRowProps {
  label: string;
  /** Optional ID used by controls that reference the visible label via aria-labelledby. */
  labelId?: string;
  /** Optional full label context exposed on hover without occupying row space. */
  labelTitle?: string;
  labelAccessory?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  layout?: 'responsive' | 'inline' | 'wrap';
}

/**
 * Reusable label-value layout row used in settings/inspector panels.
 * Renders the label above the control in narrow inspectors and switches to a
 * shared label/control grid when enough space is available. Compact controls
 * can opt into a single, non-wrapping row with `layout="inline"`, or let a
 * compact value wrap below its label only when the pair cannot fit on one line.
 */
export function SettingRow({
  label,
  labelId,
  labelTitle,
  labelAccessory,
  children,
  className = '',
  layout = 'responsive',
}: SettingRowProps) {
  const isInline = layout === 'inline';
  const isWrapping = layout === 'wrap';
  const rowRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!isWrapping) return;

    const row = rowRef.current;
    const content = row?.firstElementChild;
    const labelElement = content?.firstElementChild;
    const valueElement = content?.lastElementChild;
    if (!row || !labelElement || !valueElement || labelElement === valueElement) return;

    // Measure the natural compact row, not the already-expanded wrapped state.
    // Resetting before measurement also lets it return inline when the panel grows.
    const updateWrapping = () => {
      row.removeAttribute('data-wrapped');
      if (valueElement.getBoundingClientRect().top > labelElement.getBoundingClientRect().top + 1) {
        row.dataset.wrapped = 'true';
      }
    };

    updateWrapping();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(updateWrapping);
    observer.observe(row);
    return () => observer.disconnect();
  }, [isWrapping, label, children]);

  return (
    <div
      ref={rowRef}
      className={cn(
        isInline
          ? 'bb-inline-setting-row'
          : isWrapping
            ? 'bb-wrapping-setting-row'
            : 'bb-responsive-setting-row',
        className,
      )}
      data-layout={layout}
    >
      <div
        className={
          isInline
            ? 'bb-inline-setting-row__content flex min-h-10 flex-nowrap items-center gap-3 py-1.5 text-xs'
            : isWrapping
              ? 'bb-wrapping-setting-row__content flex min-h-10 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-1.5 text-xs'
              : 'bb-responsive-setting-row__content text-xs'
        }
      >
        <div
          className={cn(
            'flex min-w-0 items-center gap-2',
            isInline ? 'flex-1' : isWrapping ? 'max-w-full shrink-0' : 'justify-between',
          )}
        >
          <span
            id={labelId}
            title={labelTitle ?? label}
            className={cn('truncate font-medium text-gray-400', isInline ? 'min-w-0 flex-1' : '')}
          >
            {label}
          </span>
          {labelAccessory ? (
            <span className={isInline ? 'flex shrink-0 items-center' : undefined}>
              {labelAccessory}
            </span>
          ) : null}
        </div>
        <div
          className={
            isInline
              ? 'ml-auto flex shrink-0 items-center'
              : isWrapping
                ? 'bb-wrapping-setting-row__value ml-auto flex min-w-0 max-w-full items-center justify-end'
                : 'min-w-0'
          }
        >
          {children}
        </div>
      </div>
    </div>
  );
}
