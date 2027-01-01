import React from 'react';
import { Input as InputPrimitive } from '@base-ui/react/input';
import { DEFAULT_CONTROL_INPUT_CLASS, TEXT_INPUT_SURFACE_CLASS } from './controlInputStyles';
import { cn } from './cn';
import { getInputGeometryClass, type InputSize } from './inputSizeStyles';

type BaseInputProps = React.ComponentPropsWithoutRef<typeof InputPrimitive>;

export interface TextInputProps extends Omit<
  BaseInputProps,
  'className' | 'defaultValue' | 'onChange' | 'onValueChange' | 'value' | 'size'
> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  size?: InputSize;
  compact?: boolean;
  className?: string;
}

/** The bloom remains bottom-anchored, moving at 30% of cursor travel (±15%). */
const setBloomFromPosition = (input: HTMLInputElement, percent: number) => {
  const position = Math.max(35, Math.min(65, 50 + (percent - 50) * 0.3));
  input.style.setProperty('--bb-input-bloom-x', `${position.toFixed(2)}%`);
};

/** Smooth attenuation keeps a faint trace of the distant lower-corner tint. */
const rimStrength = (proximity: number) => 0.1 + 0.9 * proximity * proximity;

/** Horizontal top glow fades before the corners; bottom glow keeps its existing behavior. */
const followHoverRim = (input: HTMLInputElement, clientX: number, clientY: number) => {
  const bounds = input.getBoundingClientRect();
  if (bounds.width <= 0 || bounds.height <= 0) return;

  const x = Math.max(0, Math.min(1, (clientX - bounds.left) / bounds.width));
  const y = Math.max(0, Math.min(1, (clientY - bounds.top) / bounds.height));
  // Smoothstep away from either upper corner: top edge remains lit without a corner flare.
  const distanceFromCorner = Math.min(1, Math.min(x, 1 - x) / 0.16);
  const topCornerFade = distanceFromCorner ** 2 * (3 - 2 * distanceFromCorner);

  input.style.setProperty('--bb-input-rim-x', `${(x * 100).toFixed(1)}%`);
  input.style.setProperty(
    '--bb-input-rim-top-strength',
    (rimStrength(1 - y) * topCornerFade).toFixed(3),
  );
  input.style.setProperty('--bb-input-rim-left-strength', rimStrength(1 - x).toFixed(3));
  input.style.setProperty('--bb-input-rim-right-strength', rimStrength(x).toFixed(3));
};

const clearHoverRim = (input: HTMLInputElement) => {
  [
    '--bb-input-rim-x',
    '--bb-input-rim-top-strength',
    '--bb-input-rim-left-strength',
    '--bb-input-rim-right-strength',
  ].forEach((property) => input.style.removeProperty(property));
};

let measureContext: CanvasRenderingContext2D | null = null;

/** Follow the text caret on keyboard navigation without a DOM re-render. */
const followTextCaret = (input: HTMLInputElement) => {
  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return;
  const width = input.getBoundingClientRect().width || input.clientWidth;
  if (!width || !input.value) {
    input.style.removeProperty('--bb-input-bloom-x');
    return;
  }
  const selectionStart = input.selectionStart;
  if (selectionStart === null) return; // Number and other non-text inputs have no caret.

  // Canvas text metrics honor the actual font and accommodate right-aligned fields.
  try {
    measureContext ??= document.createElement('canvas').getContext('2d');
  } catch {
    return; // Unsupported canvas environments keep the centered bloom.
  }
  if (!measureContext) return;
  const styles = window.getComputedStyle(input);
  measureContext.font = styles.font || `${styles.fontSize} ${styles.fontFamily}`;
  const textWidth = measureContext.measureText(input.value).width;
  const beforeCaret = measureContext.measureText(input.value.slice(0, selectionStart)).width;
  const left = parseFloat(styles.paddingLeft) || 0;
  const right = parseFloat(styles.paddingRight) || 0;
  const available = Math.max(0, width - left - right);
  const alignment = styles.textAlign;
  const offset =
    alignment === 'right' || alignment === 'end'
      ? Math.max(0, available - textWidth)
      : alignment === 'center'
        ? Math.max(0, (available - textWidth) / 2)
        : 0;
  setBloomFromPosition(input, ((left + offset + beforeCaret - input.scrollLeft) / width) * 100);
};

export const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      onChange,
      onFocus,
      onBlur,
      onPointerMove,
      onPointerLeave,
      onKeyUp,
      onSelect,
      onInput,
      type = 'text',
      size = 'md',
      compact = false,
      className,
      ...props
    },
    ref,
  ) => (
    <InputPrimitive
      {...props}
      ref={ref}
      type={type}
      value={value}
      defaultValue={defaultValue}
      onChange={(event) => {
        onChange?.(event);
        if (!event.defaultPrevented) onValueChange?.(event.currentTarget.value);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        followTextCaret(event.currentTarget);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        event.currentTarget.style.removeProperty('--bb-input-bloom-x');
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        const input = event.currentTarget;
        if (
          input.disabled ||
          (typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches)
        )
          return;
        // Hover and focus share X tracking; top light stays away from the upper corners.
        // Invalid fields keep their semantic outline instead of decorative rim lighting.
        if (input.getAttribute('aria-invalid') !== 'true') {
          followHoverRim(input, event.clientX, event.clientY);
        }
        if (document.activeElement !== input) return;
        const bounds = input.getBoundingClientRect();
        if (bounds.width > 0) {
          setBloomFromPosition(input, ((event.clientX - bounds.left) / bounds.width) * 100);
        }
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        clearHoverRim(event.currentTarget);
      }}
      onKeyUp={(event) => {
        onKeyUp?.(event);
        followTextCaret(event.currentTarget);
      }}
      onSelect={(event) => {
        onSelect?.(event);
        followTextCaret(event.currentTarget);
      }}
      onInput={(event) => {
        onInput?.(event);
        followTextCaret(event.currentTarget);
      }}
      className={cn(
        DEFAULT_CONTROL_INPUT_CLASS,
        TEXT_INPUT_SURFACE_CLASS,
        size === 'sm' ? 'bb-control-toolbar' : compact ? 'bb-control-compact' : undefined,
        getInputGeometryClass(size, compact),
        'placeholder:text-gray-500',
        className,
      )}
    />
  ),
);

TextInput.displayName = 'TextInput';
