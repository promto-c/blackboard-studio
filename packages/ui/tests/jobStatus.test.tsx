import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  JobProgressTrack,
  JobStatusAction,
  JobStatusBadge,
  JobStatusCard,
  JobStatusIndicator,
  JobStatusList,
  JobStatusRow,
  clampJobProgress,
} from '../src';

describe('JobProgressTrack', () => {
  it('clamps numeric progress and exposes an accessible value without inflating zero', () => {
    expect(clampJobProgress(-10)).toBe(0);
    expect(clampJobProgress(150)).toBe(100);
    expect(clampJobProgress(Number.NaN)).toBe(0);

    const { rerender } = render(<JobProgressTrack label="Download" progress={0} />);
    let track = screen.getByRole('progressbar', { name: 'Download' });
    expect(track).toHaveAttribute('aria-valuenow', '0');
    expect(track.firstElementChild).toHaveStyle({ width: '0%' });

    rerender(<JobProgressTrack label="Download" progress={125} />);
    track = screen.getByRole('progressbar', { name: 'Download' });
    expect(track).toHaveAttribute('aria-valuenow', '100');
    expect(track.firstElementChild).toHaveStyle({ width: '100%' });
  });

  it('treats indeterminate progress as unknown and respects reduced motion', () => {
    render(<JobProgressTrack label="Analyzing" indeterminate status="queued" />);
    const track = screen.getByRole('progressbar', { name: 'Analyzing' });
    expect(track).not.toHaveAttribute('aria-valuenow');
    expect(track.firstElementChild).toHaveClass('animate-pulse', 'motion-reduce:animate-none');
    expect(track.firstElementChild).toHaveStyle({ width: '35%' });
  });
});

const jobBadgeCases = [
  { status: 'queued', label: 'Queued', tone: 'neutral' },
  { status: 'running', label: 'Running', tone: 'info' },
  { status: 'paused', label: 'Paused', tone: 'warning' },
  { status: 'cancelling', label: 'Cancelling', tone: 'warning' },
  { status: 'complete', label: 'Complete', tone: 'success' },
  { status: 'error', label: 'Error', tone: 'error' },
  { status: 'cancelled', label: 'Cancelled', tone: 'neutral' },
] as const;

describe('JobStatusBadge', () => {
  it.each(jobBadgeCases)(
    'renders $status as a title-case semantic badge',
    ({ status, label, tone }) => {
      render(<JobStatusBadge status={status} />);
      const badge = screen.getByText(label);
      expect(badge).toHaveClass('border-0', 'bb-feedback', 'text-[10px]');
      expect(badge).toHaveAttribute('data-tone', tone);
      expect(badge).not.toHaveClass('uppercase', 'tracking-[0.12em]');
      expect(badge.tagName).toBe('SPAN');
    },
  );
});

describe('Job status surfaces', () => {
  it('renders one neutral borderless surface and transparent rows', () => {
    const open = vi.fn();
    const ref = createRef<HTMLDivElement>();
    render(
      <JobStatusList ref={ref} data-testid="jobs">
        <JobStatusRow interactive role="button" tabIndex={0} onClick={open}>
          <JobStatusIndicator status="error" />
          Failed task
        </JobStatusRow>
        <JobStatusRow>
          <JobStatusIndicator status="running" />
          Running task
        </JobStatusRow>
      </JobStatusList>,
    );
    const list = screen.getByTestId('jobs');
    expect(ref.current).toBe(list);
    expect(list).toHaveClass('bb-elevated-surface', 'divide-y', 'overflow-hidden');
    expect(list).not.toHaveClass('p-2.5');
    expect(list.style.boxShadow).toBe('');
    const interactiveRow = screen.getByRole('button', { name: 'Failed task' });
    expect(interactiveRow).toHaveClass(
      'cursor-pointer',
      'px-2.5',
      'hover:bg-white/[0.06]',
      'hover:text-gray-50',
      'focus-visible:bg-white/[0.06]',
      'focus-visible:ring-inset',
    );
    expect(interactiveRow).not.toHaveClass('border', 'rounded', 'shadow', 'hover:bg-white/[0.035]');
    expect(interactiveRow).not.toHaveAttribute('title');
    expect(screen.getByText('Running task').parentElement).not.toHaveClass(
      'cursor-pointer',
      'hover:bg-white/[0.06]',
    );
    fireEvent.click(interactiveRow);
    expect(open).toHaveBeenCalledOnce();
  });

  it('renders a standalone card and delegates a right-aligned cancel action', () => {
    const cancel = vi.fn();
    render(
      <JobStatusCard
        title="Solving cameras"
        detail="Analyzing frames"
        progress={42.4}
        meta="24/40"
        progressLabel="Camera solving"
        actions={<JobStatusAction onClick={cancel}>Cancel</JobStatusAction>}
      />,
    );
    expect(screen.getByText('Solving cameras').closest('.bb-elevated-surface')).toHaveClass(
      'bb-elevated-surface',
    );
    expect(screen.getByText('Analyzing frames')).toBeInTheDocument();
    expect(screen.getByText('24/40')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Camera solving' })).toHaveAttribute(
      'aria-valuenow',
      '42.4',
    );
    const action = screen.getByRole('button', { name: 'Cancel' });
    expect(action).toHaveClass('border-0', 'bg-white/[0.055]');
    fireEvent.click(action);
    expect(cancel).toHaveBeenCalledOnce();
  });

  it('supports metadata children and avoids an unnecessary progress track', () => {
    render(
      <JobStatusCard title="Ready" status="complete">
        <span>Additional details</span>
      </JobStatusCard>,
    );
    expect(screen.getByText('Additional details')).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).toBeNull();
  });
});
