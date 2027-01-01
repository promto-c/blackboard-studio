import React, { useId, useState } from 'react';
import { ColorInput } from './ColorInput';
import { NumberField } from './NumberField';
import { cn } from './cn';
import { clampUnit } from './numeric';

/** An RGB color whose channels are normalized to the inclusive 0–1 range. */
export type NormalizedRgbColor = [red: number, green: number, blue: number];

export interface ColorPickerProps extends Omit<
  React.FieldsetHTMLAttributes<HTMLFieldSetElement>,
  'defaultValue' | 'value'
> {
  label: React.ReactNode;
  value?: NormalizedRgbColor;
  defaultValue?: NormalizedRgbColor;
  onValueChange?: (value: NormalizedRgbColor) => void;
  alpha?: number;
  defaultAlpha?: number;
  onAlphaChange?: (value: number) => void;
  alphaLabel?: React.ReactNode;
  showAlpha?: boolean;
  colorInputRef?: React.Ref<HTMLInputElement>;
}

const DEFAULT_COLOR: NormalizedRgbColor = [0, 0, 0];
const normalizeColor = (value: NormalizedRgbColor): NormalizedRgbColor =>
  value.map(clampUnit) as NormalizedRgbColor;
const colorToHex = (value: NormalizedRgbColor): string => {
  const [red, green, blue] = normalizeColor(value).map((channel) => Math.round(channel * 255));
  return `#${((1 << 24) + (red << 16) + (green << 8) + blue).toString(16).slice(1).toUpperCase()}`;
};
const hexToColor = (hex: string): NormalizedRgbColor => [
  parseInt(hex.slice(1, 3), 16) / 255,
  parseInt(hex.slice(3, 5), 16) / 255,
  parseInt(hex.slice(5, 7), 16) / 255,
];

/**
 * A domain-neutral normalized RGB color field with an optional alpha input.
 *
 * @example
 * ```tsx
 * <ColorPicker label="Tint" value={tint} onValueChange={setTint} />
 * ```
 */
export const ColorPicker = React.forwardRef<HTMLFieldSetElement, ColorPickerProps>(
  (
    {
      label,
      value,
      defaultValue = DEFAULT_COLOR,
      onValueChange,
      alpha,
      defaultAlpha,
      onAlphaChange,
      alphaLabel = 'A',
      showAlpha,
      colorInputRef,
      className,
      disabled = false,
      ...fieldsetProps
    },
    forwardedRef,
  ) => {
    const generatedId = useId();
    const legendId = `${generatedId}-label`;
    const colorInputId = `${generatedId}-color`;
    const alphaInputId = `${generatedId}-alpha`;
    const alphaLabelId = `${generatedId}-alpha-label`;
    const [uncontrolledValue, setUncontrolledValue] = useState<NormalizedRgbColor>(() =>
      normalizeColor(defaultValue),
    );
    const [uncontrolledAlpha, setUncontrolledAlpha] = useState(() => clampUnit(defaultAlpha ?? 1));
    const resolvedValue = normalizeColor(value ?? uncontrolledValue);
    const resolvedAlpha = clampUnit(alpha ?? uncontrolledAlpha);
    const hexValue = colorToHex(resolvedValue);
    const alphaPercent = Math.round(resolvedAlpha * 100);
    const showAlphaControl =
      showAlpha ??
      (alpha !== undefined || defaultAlpha !== undefined || onAlphaChange !== undefined);

    const handleColorChange = (nextHex: string) => {
      const nextValue = hexToColor(nextHex);
      if (value === undefined) setUncontrolledValue(nextValue);
      onValueChange?.(nextValue);
    };

    const handleAlphaChange = (nextPercent: number | null) => {
      if (nextPercent === null || !Number.isFinite(nextPercent)) return;
      const nextAlpha = clampUnit(nextPercent / 100);
      if (alpha === undefined) setUncontrolledAlpha(nextAlpha);
      onAlphaChange?.(nextAlpha);
    };

    return (
      <fieldset
        {...fieldsetProps}
        ref={forwardedRef}
        disabled={disabled}
        data-disabled={disabled ? '' : undefined}
        className={cn('m-0 min-w-0 space-y-2 border-0 p-0', className)}
      >
        <legend id={legendId} className="p-0 text-xs font-medium text-gray-400">
          {label}
        </legend>
        <div className="flex items-center gap-2">
          <div
            className="relative h-8 w-8 shrink-0 overflow-hidden rounded-md border-2 border-gray-600 focus-within:border-primary-400/60 focus-within:ring-2 focus-within:ring-primary-400/25"
            style={{
              backgroundImage:
                'linear-gradient(45deg, rgba(255,255,255,0.08) 25%, transparent 25%, transparent 75%, rgba(255,255,255,0.08) 75%), linear-gradient(45deg, rgba(255,255,255,0.08) 25%, transparent 25%, transparent 75%, rgba(255,255,255,0.08) 75%)',
              backgroundPosition: '0 0, 4px 4px',
              backgroundSize: '8px 8px',
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundColor: `rgb(${Math.round(resolvedValue[0] * 255)} ${Math.round(
                  resolvedValue[1] * 255,
                )} ${Math.round(resolvedValue[2] * 255)} / ${resolvedAlpha})`,
              }}
            />
            <ColorInput
              ref={colorInputRef}
              id={colorInputId}
              aria-labelledby={legendId}
              disabled={disabled}
              value={hexValue}
              onValueChange={handleColorChange}
              className="absolute -left-1 -top-1 h-12 w-12 border-0 p-0 opacity-0"
            />
          </div>
          <output
            htmlFor={colorInputId}
            className="min-w-0 flex-1 truncate font-mono text-xs text-gray-300"
          >
            {hexValue}
          </output>
          {showAlphaControl ? (
            <div className="flex w-28 items-center gap-1.5 text-[11px] text-gray-300">
              <label
                id={alphaLabelId}
                htmlFor={alphaInputId}
                className="text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-500"
              >
                {alphaLabel}
              </label>
              <NumberField
                id={alphaInputId}
                aria-labelledby={`${legendId} ${alphaLabelId}`}
                min={0}
                max={100}
                step={1}
                disabled={disabled}
                value={alphaPercent}
                onValueChange={handleAlphaChange}
                rootClassName="min-w-0 flex-1"
                showSteppers={false}
                suffix="%"
              />
            </div>
          ) : null}
        </div>
      </fieldset>
    );
  },
);

ColorPicker.displayName = 'ColorPicker';
