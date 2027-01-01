import React from 'react';
import { ArrowDownTray, ComputerDesktop, Power, RotateLoop } from '@bb-studio/icons';
import { BadgeButton } from './Badge';
import { Popover, type PopoverProps } from './Popover';
import { cn } from './cn';

export type AppStatusTone = 'info' | 'warning' | 'error' | 'success';
const toneClass: Record<AppStatusTone, string> = {
  info: 'bg-sky-300',
  warning: 'bg-amber-300',
  error: 'bg-red-300',
  success: 'bg-emerald-300',
};

export interface AppStatusPopoverProps extends Omit<PopoverProps, 'trigger' | 'children'> {
  label: string;
  icon?: React.ReactNode;
  /** Visual icon size only; the trigger footprint is unchanged. */
  iconSize?: 'sm' | 'lg';
  tone?: AppStatusTone;
  buttonClassName?: string;
  children: PopoverProps['children'];
}

/** Shared application-status trigger with a passive notification dot and app-owned panel. */
export function AppStatusPopover({
  label,
  icon,
  iconSize = 'sm',
  tone,
  buttonClassName,
  children,
  align = 'end',
  className = 'w-72 max-w-[calc(100vw-1.25rem)]',
  popupLabel = 'App status',
  ...props
}: AppStatusPopoverProps) {
  return (
    <Popover
      {...props}
      align={align}
      className={className}
      popupLabel={popupLabel}
      trigger={
        <span className="relative inline-flex shrink-0">
          <button
            type="button"
            aria-label={label}
            title={label}
            className={cn(
              'bb-action-surface bb-button-ghost inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-0 p-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-300/35',
              buttonClassName,
            )}
          >
            <span
              className={cn(
                'pointer-events-none flex items-center justify-center [&>svg]:h-full [&>svg]:w-full [&>img]:h-full [&>img]:w-full',
                iconSize === 'lg' ? 'h-5 w-5' : 'h-3.5 w-3.5',
              )}
              aria-hidden="true"
            >
              {icon ?? <ComputerDesktop />}
            </span>
          </button>
          {tone ? (
            <span
              data-app-status-tone={tone}
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full',
                toneClass[tone],
              )}
            />
          ) : null}
        </span>
      }
    >
      {children}
    </Popover>
  );
}

export interface AppVersionLabelProps {
  version: string;
}

/** Current installed application version. */
export function AppVersionLabel({ version }: AppVersionLabelProps) {
  return <span className="shrink-0 font-mono text-[10px] text-gray-500">v{version}</span>;
}

export interface AppStatusSummaryProps {
  title: string;
  description: string;
  version?: string;
  updateReady?: boolean;
  applying?: boolean;
  canInstall?: boolean;
  checking?: boolean;
  checkDisabled?: boolean;
  showCheck?: boolean;
  restartDisabled?: boolean;
  installHint?: string;
  error?: string | null;
  onRestart: () => void;
  onInstall: () => void;
  onCheck: () => void;
}

/** Compact local-app PWA panel; callbacks own lifecycle, permissions and persistence. */
export function AppStatusSummary({
  title,
  description,
  version,
  updateReady,
  applying,
  canInstall,
  checking,
  checkDisabled,
  showCheck,
  restartDisabled,
  installHint,
  error,
  onRestart,
  onInstall,
  onCheck,
}: AppStatusSummaryProps) {
  return (
    <div className="grid gap-2 p-1 text-xs text-gray-400">
      <div className="flex min-w-0 items-center justify-between gap-2">
        <strong className="text-[13px] text-gray-100">{title}</strong>
        {version ? <AppVersionLabel version={version} /> : null}
      </div>
      <p className="m-0">{description}</p>
      {installHint ? <p className="m-0">{installHint}</p> : null}
      {error ? (
        <p role="status" className="m-0">
          {error}
        </p>
      ) : null}
      {updateReady || canInstall || showCheck ? (
        <div
          role="group"
          aria-label="App actions"
          className="flex flex-wrap items-center justify-end gap-1.5"
        >
          {!updateReady && showCheck ? (
            <BadgeButton size="lg" disabled={checkDisabled || checking} onClick={onCheck}>
              <RotateLoop
                className={cn('h-4 w-4', checking && 'animate-spin')}
                aria-hidden="true"
              />
              {checking ? 'Checking…' : 'Check updates'}
            </BadgeButton>
          ) : null}
          {canInstall ? (
            <BadgeButton
              size="lg"
              tone={updateReady ? 'neutral' : 'info'}
              disabled={applying}
              onClick={onInstall}
            >
              <ArrowDownTray className="h-4 w-4" aria-hidden="true" />
              Install app
            </BadgeButton>
          ) : null}
          {updateReady ? (
            <BadgeButton
              size="lg"
              tone="warning"
              disabled={applying || restartDisabled}
              onClick={onRestart}
            >
              <Power className="h-4 w-4" aria-hidden="true" />
              {applying ? 'Restarting…' : 'Restart to update'}
            </BadgeButton>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
