import { colors } from './accentTheme';
import { PreferenceSelectionTile } from './PreferenceSelectionTile';

const colorDisplayNames: { [key: string]: string } = {
  teal: 'Teal',
  blue: 'Blue',
  rose: 'Rose',
  amber: 'Amber',
  green: 'Green',
  indigo: 'Indigo',
};

const rgbToHex = (rgbString: string) => {
  const [r, g, b] = rgbString.split(' ').map(Number);
  return (
    '#' +
    [r, g, b]
      .map((x) => {
        const hex = x.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
      })
      .join('')
  );
};

function AccentSwatch({
  colorKey,
  isActive,
  onSelect,
}: {
  colorKey: string;
  isActive: boolean;
  onSelect: () => void;
}) {
  const colorHex = rgbToHex(colors[colorKey][500]);
  const label = colorDisplayNames[colorKey];

  return (
    <PreferenceSelectionTile
      label={label}
      description={<span className="font-mono">{colorHex}</span>}
      preview={
        <span
          className="block h-9 w-9 rounded-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.20),inset_0_-2px_7px_rgba(0,0,0,0.12)]"
          style={{ backgroundColor: colorHex }}
        />
      }
      selected={isActive}
      onSelect={onSelect}
      ariaLabel={`Set primary color to ${label}`}
    />
  );
}

export interface AccentColorPickerProps {
  value: string;
  onValueChange: (color: string) => void;
}

/** Shared palette selector used by application Preferences. */
export function AccentColorPicker({ value, onValueChange }: AccentColorPickerProps) {
  return (
    <div
      className="grid gap-2"
      style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 9rem), 1fr))' }}
    >
      {Object.keys(colors).map((color) => (
        <AccentSwatch
          key={color}
          colorKey={color}
          isActive={value === color}
          onSelect={() => onValueChange(color)}
        />
      ))}
    </div>
  );
}
