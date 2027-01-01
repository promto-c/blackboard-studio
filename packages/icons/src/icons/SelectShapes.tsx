import type { OutlineIconProps } from '../OutlineIconProps';

/** A closed curve with two visible vertices: selection at shape granularity. */
export function SelectShapes({ className, strokeWidth = 1.5 }: OutlineIconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3.5 3.5 12.5 3 13 12 3 12.5Z" />
      <circle cx="3.5" cy="3.5" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="13" cy="12" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}
