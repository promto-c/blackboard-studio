import { fireEvent, render, screen } from '@testing-library/react';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { CollapsibleNotice } from '../src';

describe('CollapsibleNotice', () => {
  it('uses the shared feedback surface with one full-width disclosure header', () => {
    render(
      <CollapsibleNotice
        title="Missing models"
        description="Install before running."
        icon={<span>!</span>}
        tone="warning"
        defaultOpen={false}
        triggerLabel="Show missing models"
      >
        <button type="button">Download</button>
      </CollapsibleNotice>,
    );

    const trigger = screen.getByRole('button', { name: 'Show missing models' });
    const surface = trigger.closest('.bb-collapsible-notice');
    expect(surface).toHaveClass('bb-feedback', 'border-0', 'overflow-hidden');
    expect(surface).toHaveAttribute('data-tone', 'warning');
    expect(surface).toHaveAttribute('data-surface', 'auto');
    expect(trigger).toHaveClass('w-full', 'bb-collapsible-notice__trigger');
    expect(trigger.parentElement).toHaveClass('bb-collapsible-notice__root');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger.querySelectorAll('svg')).toHaveLength(1);
    expect(screen.queryByRole('button', { name: 'Download' })).not.toBeInTheDocument();

    // Both the text and the icon belong to the same accessible disclosure button.
    fireEvent.click(screen.getByText('Missing models'));
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const download = screen.getByRole('button', { name: 'Download' });
    expect(trigger.contains(download)).toBe(false);
    expect(download.closest('[id]')?.id).toBe(trigger.getAttribute('aria-controls'));
  });

  it('opts into shared translucent feedback without changing the disclosure semantics', () => {
    render(
      <CollapsibleNotice
        title="Missing models"
        tone="warning"
        surface="glass"
        triggerLabel="Hide model details"
        open
      >
        <div className="bb-recessed-panel-surface bb-recessed-panel-surface--warm">
          <button type="button">Download</button>
        </div>
      </CollapsibleNotice>,
    );
    const disclosure = screen.getByRole('button', { name: 'Hide model details' });
    const notice = disclosure.closest('.bb-feedback');
    expect(notice).toHaveAttribute('data-surface', 'glass');
    expect(notice).toHaveAttribute('data-tone', 'warning');
    const download = screen.getByRole('button', { name: 'Download' });
    expect(download.closest('.bb-recessed-panel-surface')).toHaveClass(
      'bb-recessed-panel-surface--warm',
    );
    expect(disclosure).not.toContainElement(download);
    expect(disclosure).toHaveAttribute('aria-expanded', 'true');
  });

  it('allows Panel-style auto without nesting model actions inside the disclosure trigger', () => {
    render(
      <CollapsibleNotice title="Models" surface="auto" open>
        <button type="button">Copy URL</button>
      </CollapsibleNotice>,
    );
    const notice = screen.getByText('Models').closest('.bb-feedback');
    expect(notice).toHaveAttribute('data-surface', 'auto');
    expect(
      screen.getByRole('button', { name: 'Copy URL' }).closest('.bb-collapsible-notice__trigger'),
    ).toBeNull();
  });

  it('emphasizes only the warning notice icon, preserving the message and other tones', () => {
    const icon = <span data-testid="notice-icon">!</span>;
    const { rerender } = render(
      <CollapsibleNotice tone="warning" title="Warning" icon={icon}>
        Details
      </CollapsibleNotice>,
    );
    expect(screen.getByTestId('notice-icon').parentElement).toHaveClass('bb-warning-emphasis');
    expect(screen.getByText('Warning')).not.toHaveClass('bb-warning-emphasis');
    rerender(
      <CollapsibleNotice tone="info" title="Information" icon={icon}>
        Details
      </CollapsibleNotice>,
    );
    expect(screen.getByTestId('notice-icon').parentElement).not.toHaveClass('bb-warning-emphasis');
  });

  it('defaults every tone to auto while respecting explicit solid overrides', () => {
    const { rerender } = render(
      <CollapsibleNotice title="Information" tone="info">
        Details
      </CollapsibleNotice>,
    );
    expect(screen.getByText('Information').closest('.bb-feedback')).toHaveAttribute(
      'data-surface',
      'auto',
    );
    rerender(
      <CollapsibleNotice title="Warning" tone="warning">
        Details
      </CollapsibleNotice>,
    );
    expect(screen.getByText('Warning').closest('.bb-feedback')).toHaveAttribute(
      'data-surface',
      'auto',
    );
    rerender(
      <CollapsibleNotice title="Solid information" tone="info" surface="solid">
        Details
      </CollapsibleNotice>,
    );
    expect(screen.getByText('Solid information').closest('.bb-feedback')).toHaveAttribute(
      'data-surface',
      'solid',
    );
  });

  it('supports controlled state without invoking content actions as disclosure events', () => {
    const onAction = vi.fn();
    const onOpenChange = vi.fn();
    function Harness() {
      const [open, setOpen] = useState(true);
      return (
        <CollapsibleNotice
          title="Missing models"
          description="Install or choose an available model."
          open={open}
          onOpenChange={(nextOpen) => {
            onOpenChange(nextOpen);
            setOpen(nextOpen);
          }}
          triggerLabel={open ? 'Hide details' : 'Show details'}
        >
          <button type="button" onClick={onAction}>
            Download
          </button>
        </CollapsibleNotice>
      );
    }

    render(<Harness />);
    const download = screen.getByRole('button', { name: 'Download' });
    fireEvent.click(download);
    expect(onAction).toHaveBeenCalledOnce();
    expect(onOpenChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText('Install or choose an available model.'));
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
    const show = screen.getByRole('button', { name: 'Show details' });
    expect(show).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('button', { name: 'Download' })).not.toBeInTheDocument();
    fireEvent.click(show);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole('button', { name: 'Download' })).toBeInTheDocument();
  });

  it('forwards native attributes, root ref and content styling', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <CollapsibleNotice
        ref={ref}
        title="Status"
        tone="info"
        data-testid="notice"
        className="mt-2"
        contentClassName="gap-1"
        open
      >
        <span>Content</span>
      </CollapsibleNotice>,
    );
    expect(ref.current).toBe(screen.getByTestId('notice'));
    expect(ref.current).toHaveClass('mt-2');
    expect(ref.current).toHaveAttribute('data-tone', 'info');
    expect(screen.getByText('Content').parentElement).toHaveClass('gap-1');
  });
});
