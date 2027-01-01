import React from 'react';
import { Badge, type BadgeProps } from './Badge';
import { cn } from './cn';

export type JobStatus =
  | 'queued'
  | 'running'
  | 'paused'
  | 'cancelling'
  | 'complete'
  | 'error'
  | 'cancelled';

const STATUS_LABELS: Record<JobStatus, string> = {
  queued: 'Queued',
  running: 'Running',
  paused: 'Paused',
  cancelling: 'Cancelling',
  complete: 'Complete',
  error: 'Error',
  cancelled: 'Cancelled',
};

const STATUS_BADGE_TONES: Record<JobStatus, NonNullable<BadgeProps['tone']>> = {
  queued: 'neutral',
  running: 'info',
  paused: 'warning',
  cancelling: 'warning',
  complete: 'success',
  error: 'error',
  cancelled: 'neutral',
};

export interface JobStatusBadgeProps extends Omit<BadgeProps, 'children' | 'tone' | 'uppercase'> {
  status: JobStatus;
}

/** Title-case job lifecycle label, using the same semantic colors as other badges. */
export const JobStatusBadge = React.forwardRef<HTMLSpanElement, JobStatusBadgeProps>(
  ({ status, size = 'sm', className, ...props }, ref) => (
    <Badge
      {...props}
      ref={ref}
      size={size}
      tone={STATUS_BADGE_TONES[status]}
      className={cn('shrink-0 text-[10px] tracking-normal', className)}
    >
      {STATUS_LABELS[status]}
    </Badge>
  ),
);
JobStatusBadge.displayName = 'JobStatusBadge';

const STATUS_DOT_CLASSES: Record<JobStatus, string> = {
  queued: 'bg-[#c6a97a]',
  running: 'bg-[#a5bcc1]',
  paused: 'bg-[#c5b4d9]',
  cancelling: 'bg-[#c6a97a]',
  complete: 'bg-[#a5c8b0]',
  error: 'bg-[#d2a2ac]',
  cancelled: 'bg-gray-500',
};

const PROGRESS_FILL_CLASSES: Record<JobStatus, string> = {
  queued: 'bg-[#c6a97a]',
  running: 'bg-[#97aab0]',
  paused: 'bg-[#ac9fbc]',
  cancelling: 'bg-[#c6a97a]',
  complete: 'bg-[#a5c8b0]',
  error: 'bg-[#d2a2ac]',
  cancelled: 'bg-gray-500',
};

export const clampJobProgress = (progress: number | undefined): number =>
  Math.min(100, Math.max(0, Number.isFinite(progress) ? (progress ?? 0) : 0));

export interface JobStatusIndicatorProps {
  status: JobStatus;
  className?: string;
}

export function JobStatusIndicator({ status, className }: JobStatusIndicatorProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-block h-1.5 w-1.5 shrink-0 rounded-full',
        STATUS_DOT_CLASSES[status],
        className,
      )}
    />
  );
}

export interface JobProgressTrackProps extends React.HTMLAttributes<HTMLDivElement> {
  progress?: number;
  indeterminate?: boolean;
  status?: JobStatus;
  label: string;
  /** Opt out of continuous animation for GPU-intensive work. */
  animated?: boolean;
}

/** Shared accessible progress track; avoids making 0% appear completed or nonzero. */
export function JobProgressTrack({
  progress,
  indeterminate = false,
  status = 'running',
  label,
  animated = true,
  className,
  ...props
}: JobProgressTrackProps) {
  const value = clampJobProgress(progress);
  return (
    <div
      {...props}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={indeterminate ? undefined : value}
      className={cn('h-1 overflow-hidden rounded-full bg-white/10', className)}
    >
      <div
        aria-hidden="true"
        className={cn(
          'h-full rounded-full',
          PROGRESS_FILL_CLASSES[status],
          animated && 'transition-[width] duration-300 motion-reduce:transition-none',
          animated && indeterminate && 'animate-pulse motion-reduce:animate-none',
        )}
        style={{ width: `${indeterminate ? Math.max(value, 35) : value}%` }}
      />
    </div>
  );
}

export const JobStatusAction = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, type = 'button', ...props }, ref) => (
  <button
    {...props}
    ref={ref}
    type={type}
    className={cn(
      'inline-flex min-h-6 shrink-0 appearance-none items-center justify-center rounded-md border-0 bg-white/[0.055] px-2 py-1 text-[10px] font-medium text-gray-200 transition-colors hover:bg-white/[0.09] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 disabled:cursor-not-allowed disabled:opacity-40',
      className,
    )}
  />
));
JobStatusAction.displayName = 'JobStatusAction';

const SURFACE_CLASS = 'bb-elevated-surface min-w-0 rounded-lg text-gray-200';

export interface JobStatusListProps extends React.HTMLAttributes<HTMLDivElement> {}

/** One neutral, subtly elevated container for related jobs. */
export const JobStatusList = React.forwardRef<HTMLDivElement, JobStatusListProps>(
  ({ className, style, children, ...props }, ref) => (
    <div
      {...props}
      ref={ref}
      className={cn(SURFACE_CLASS, 'divide-y divide-white/[0.07] overflow-hidden', className)}
      style={style}
    >
      {children}
    </div>
  ),
);
JobStatusList.displayName = 'JobStatusList';

export interface JobStatusRowProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Enables a flat, full-width hover surface and keyboard focus for navigable rows. */
  interactive?: boolean;
}

/** Full-width list row; only the parent list has rounded corners and elevation. */
export const JobStatusRow = React.forwardRef<HTMLDivElement, JobStatusRowProps>(
  ({ interactive = false, className, ...props }, ref) => (
    <div
      {...props}
      ref={ref}
      className={cn(
        'min-w-0 px-2.5 py-2.5',
        interactive
          ? 'cursor-pointer transition-colors hover:bg-white/[0.06] hover:text-gray-50 focus-visible:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-white/30'
          : '',
        className,
      )}
    />
  ),
);
JobStatusRow.displayName = 'JobStatusRow';

export interface JobStatusCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title: React.ReactNode;
  detail?: React.ReactNode;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  progress?: number;
  indeterminate?: boolean;
  progressLabel?: string;
  animateProgress?: boolean;
  status?: JobStatus;
}

/** One standalone processing surface; callbacks and feature metadata stay with the caller. */
export const JobStatusCard = React.forwardRef<HTMLDivElement, JobStatusCardProps>(
  (
    {
      title,
      detail,
      meta,
      actions,
      progress,
      indeterminate = false,
      progressLabel,
      animateProgress = true,
      status = 'running',
      children,
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const hasProgress = indeterminate || progress !== undefined;
    return (
      <div {...props} ref={ref} className={cn(SURFACE_CLASS, 'p-3', className)} style={style}>
        <div className="flex min-w-0 items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <JobStatusIndicator status={status} />
            <div className="min-w-0 text-[11px] font-semibold leading-4">{title}</div>
          </div>
          {actions != null ? (
            <div className="flex shrink-0 items-center gap-1">{actions}</div>
          ) : null}
        </div>
        {detail != null || meta != null || hasProgress ? (
          <div className="mt-1 flex min-w-0 items-center justify-between gap-2 text-[10px] leading-4 text-gray-400">
            <div className="min-w-0 truncate">{detail}</div>
            <div className="shrink-0 font-mono text-gray-300">
              {meta ??
                (hasProgress && !indeterminate
                  ? `${Math.round(clampJobProgress(progress))}%`
                  : null)}
            </div>
          </div>
        ) : null}
        {hasProgress ? (
          <JobProgressTrack
            className="mt-2"
            progress={progress}
            indeterminate={indeterminate}
            status={status}
            animated={animateProgress}
            label={progressLabel ?? (typeof title === 'string' ? title : 'Job progress')}
          />
        ) : null}
        {children}
      </div>
    );
  },
);
JobStatusCard.displayName = 'JobStatusCard';
