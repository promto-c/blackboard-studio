import type { OutlineIconProps } from '../OutlineIconProps';
/** Small outline warning triangle for compact diagnostics and feedback. */
export function ExclamationTriangle({ className, strokeWidth = 1.5 }: OutlineIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10.25 4.5 2.8 17.5a2 2 0 0 0 1.75 3h14.9a2 2 0 0 0 1.75-3L13.75 4.5a2 2 0 0 0-3.5 0Z" />
      <path d="M12 9v4.5m0 3h.01" />
    </svg>
  );
}
