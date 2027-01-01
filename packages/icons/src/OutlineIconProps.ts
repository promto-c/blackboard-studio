/** Props shared by ordinary SVG glyphs whose strokes use one inherited weight. */
export interface OutlineIconProps {
  className?: string;
  /** Per-use override in SVG user units; omit to use the icon's default. */
  strokeWidth?: number;
}
