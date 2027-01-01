import type { OutlineIconProps } from '../OutlineIconProps';
export function Film({ className, strokeWidth = 1.5 }: OutlineIconProps) {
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
    >
      {/* Outer film frame */}
      <rect x="2.25" y="4.5" width="19.5" height="15" rx="1.5" />

      {/* Inner image area */}
      <path d="M6.75 4.5v15M17.25 4.5v15" />

      {/* Left sprocket holes */}
      <path d="M2.25 8.25h4.5M2.25 12h4.5M2.25 15.75h4.5" />

      {/* Right sprocket holes */}
      <path d="M17.25 8.25h4.5M17.25 12h4.5M17.25 15.75h4.5" />
    </svg>
  );
}
