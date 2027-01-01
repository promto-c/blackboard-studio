import type { OutlineIconProps } from '../OutlineIconProps';
import React from 'react';
import { MessageOutline } from '../internal/MessageOutline';

/** An empty-state invitation to start a new conversation. */
export function ChatPlus({ className, strokeWidth = 1.5 }: OutlineIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      aria-hidden="true"
    >
      <MessageOutline plus />
    </svg>
  );
}
