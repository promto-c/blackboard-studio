import React from 'react';
import { cn } from './cn';
import type { FeedbackTone } from './feedbackTone';

/** Shared neutral island for compact status information and related actions. */
export const StatusSurface = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, style, ...props }, ref) => (
    <div
      {...props}
      ref={ref}
      className={cn('bb-elevated-surface min-w-0 rounded-lg', className)}
      style={style}
    />
  ),
);
StatusSurface.displayName = 'StatusSurface';

export type StatusSummaryTone = Exclude<FeedbackTone, 'accent'>;

export interface StatusSummaryRow {
  label: string;
  value: React.ReactNode;
  tone?: StatusSummaryTone;
}

export interface StatusSummarySection {
  title: string;
  rows: readonly StatusSummaryRow[];
}

export interface StatusSummaryGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  sections: readonly StatusSummarySection[];
}

const VALUE_TONE_CLASSES: Record<StatusSummaryTone, string> = {
  neutral: 'text-gray-200',
  success: 'text-[#a8d3b9]',
  warning: 'text-[#c9b79b]',
  error: 'text-[#e0c9cc]',
  info: 'text-[#c8d7e1]',
};

/** A single, bordered-free summary surface with internal separators and semantic values. */
export const StatusSummaryGroup = React.forwardRef<HTMLDivElement, StatusSummaryGroupProps>(
  ({ sections, className, ...props }, ref) => (
    <StatusSurface
      {...props}
      ref={ref}
      className={cn('grid grid-cols-2 p-3 text-[11px]', className)}
    >
      {sections.map((section, index) => (
        <section
          key={section.title}
          aria-label={section.title}
          className={cn('min-w-0', index > 0 && 'border-l border-white/[0.07] pl-3.5 ml-3.5')}
        >
          <h3 className="text-[10px] font-semibold text-gray-400">{section.title}</h3>
          <dl className="mt-2 space-y-1.5">
            {section.rows.map((row) => (
              <div key={row.label} className="flex min-w-0 items-center justify-between gap-2">
                <dt className="min-w-0 truncate text-gray-500">{row.label}</dt>
                <dd
                  className={cn(
                    'min-w-0 truncate text-right',
                    VALUE_TONE_CLASSES[row.tone ?? 'neutral'],
                  )}
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </StatusSurface>
  ),
);
StatusSummaryGroup.displayName = 'StatusSummaryGroup';
