import React from 'react';
import { Check, Copy } from '@bb-studio/icons';
import { cn } from './cn';
import { InlineNotice, type InlineNoticeProps, type InlineNoticeTone } from './InlineNotice';

/** A compact optional action attached to a diagnostic; not the copy icon in a command field. */
export const DiagnosticAction = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, type = 'button', ...props }, ref) => (
  <button
    {...props}
    ref={ref}
    type={type}
    className={cn(
      'inline-flex min-h-6 shrink-0 appearance-none items-center justify-center rounded-md border-0 bg-white/[0.055] px-2 py-1 text-[10px] font-medium text-current transition-colors hover:bg-white/[0.09] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 disabled:cursor-not-allowed disabled:opacity-40',
      className,
    )}
  />
));
DiagnosticAction.displayName = 'DiagnosticAction';

interface DiagnosticContentProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  recommendation?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

function DiagnosticContent({
  title,
  description,
  recommendation,
  actions,
  children,
  titleClassName,
}: DiagnosticContentProps & { titleClassName?: string }) {
  return (
    <>
      <div className="flex min-w-0 items-start justify-between gap-2">
        <div className={cn('min-w-0 text-[11px] font-semibold leading-4', titleClassName)}>
          {title}
        </div>
        {actions != null ? <div className="flex shrink-0 items-center gap-1">{actions}</div> : null}
      </div>
      {description != null ? (
        <div className="mt-1 text-[10px] leading-4 opacity-80">{description}</div>
      ) : null}
      {recommendation != null ? (
        <div className="mt-1 text-[10px] leading-4 opacity-80">Try: {recommendation}</div>
      ) : null}
      {children}
    </>
  );
}

export interface DiagnosticPanelProps
  extends Omit<InlineNoticeProps, 'children' | 'title'>, DiagnosticContentProps {}

/** One self-contained diagnostic using the same tone/elevation as InlineNotice. */
export const DiagnosticPanel = React.forwardRef<HTMLDivElement, DiagnosticPanelProps>(
  (
    {
      title,
      description,
      recommendation,
      actions,
      children,
      className,
      tone = 'warning',
      ...props
    },
    ref,
  ) => (
    <InlineNotice {...props} ref={ref} tone={tone} className={cn('p-3', className)}>
      <DiagnosticContent
        title={title}
        description={description}
        recommendation={recommendation}
        actions={actions}
      >
        {children}
      </DiagnosticContent>
    </InlineNotice>
  ),
);
DiagnosticPanel.displayName = 'DiagnosticPanel';

export interface DiagnosticGroupProps extends Omit<InlineNoticeProps, 'title' | 'tone'> {
  title: React.ReactNode;
  count?: number;
}

/** One neutral surface containing related diagnostic rows, without nested cards. */
export const DiagnosticGroup = React.forwardRef<HTMLDivElement, DiagnosticGroupProps>(
  ({ title, count, children, className, ...props }, ref) => (
    <InlineNotice
      {...props}
      ref={ref}
      tone="neutral"
      className={cn('bb-feedback-subdued p-3', className)}
    >
      <div className="flex min-w-0 items-center justify-between gap-2">
        <div className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
          {title}
        </div>
        {count !== undefined ? (
          <div className="text-[10px] text-gray-500">
            {count} {count === 1 ? 'issue' : 'issues'}
          </div>
        ) : null}
      </div>
      <div className="mt-1 divide-y divide-white/[0.07]">{children}</div>
    </InlineNotice>
  ),
);
DiagnosticGroup.displayName = 'DiagnosticGroup';

export interface DiagnosticRowProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>, DiagnosticContentProps {
  tone?: InlineNoticeTone;
}

const ROW_TITLE_TONES: Record<InlineNoticeTone, string> = {
  error: 'text-[#e0aeb9]',
  warning: 'text-[#dec9a2]',
  success: 'text-[#c4dcca]',
  info: 'text-[#c8d7e1]',
  neutral: 'text-gray-200',
};

/** Transparent diagnostic row, visually separated by its parent group's dividers. */
export const DiagnosticRow = React.forwardRef<HTMLDivElement, DiagnosticRowProps>(
  (
    {
      tone = 'warning',
      title,
      description,
      recommendation,
      actions,
      children,
      className,
      ...props
    },
    ref,
  ) => (
    <div
      {...props}
      ref={ref}
      className={cn('min-w-0 py-2.5 text-gray-300 first:pt-1 last:pb-0', className)}
    >
      <DiagnosticContent
        title={title}
        titleClassName={ROW_TITLE_TONES[tone]}
        description={description}
        recommendation={recommendation}
        actions={actions}
      >
        {children}
      </DiagnosticContent>
    </div>
  ),
);
DiagnosticRow.displayName = 'DiagnosticRow';

export interface DiagnosticCommandProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
  copyLabel?: string;
}

/** Read-only command with a transparent, trailing Copy icon revealed on hover/focus. */
export function DiagnosticCommand({
  value,
  copyLabel = 'Copy command',
  className,
  ...props
}: DiagnosticCommandProps) {
  const [copied, setCopied] = React.useState(false);
  const [copyFailed, setCopyFailed] = React.useState(false);

  React.useEffect(() => {
    setCopied(false);
    setCopyFailed(false);
  }, [value]);

  React.useEffect(() => {
    if (!copied && !copyFailed) return;
    const timeout = window.setTimeout(() => {
      setCopied(false);
      setCopyFailed(false);
    }, 1500);
    return () => window.clearTimeout(timeout);
  }, [copied, copyFailed]);

  const copyCommand = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setCopyFailed(false);
    } catch {
      setCopied(false);
      setCopyFailed(true);
    }
  };

  const label = copyFailed ? 'Could not copy command' : copied ? 'Copied command' : copyLabel;

  return (
    <div
      {...props}
      className={cn(
        'group/command relative mt-2 flex min-h-8 min-w-0 items-center rounded-md bg-black/25',
        className,
      )}
    >
      <code className="block w-full min-w-0 overflow-x-auto whitespace-nowrap py-2 pl-2.5 pr-10 font-mono text-[10px] leading-4 text-gray-300">
        {value}
      </code>
      <button
        type="button"
        onClick={() => void copyCommand()}
        aria-label={label}
        title={label}
        className="absolute right-1 top-1/2 flex h-7 w-7 appearance-none -translate-y-1/2 items-center justify-center rounded border-0 bg-transparent p-0 text-gray-400 opacity-0 shadow-none transition-[opacity,color] hover:bg-transparent hover:text-white focus:bg-transparent focus:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/50 group-hover/command:opacity-100 group-focus-within/command:opacity-100 [@media(hover:none)]:opacity-100"
      >
        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      </button>
    </div>
  );
}
