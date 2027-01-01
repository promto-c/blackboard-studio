import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ActionNotice, Button } from '../src';

describe('ActionNotice', () => {
  it('uses the shared borderless warning surface with trailing security control', () => {
    const onToggle = vi.fn();
    const ref = createRef<HTMLDivElement>();
    render(
      <ActionNotice
        ref={ref}
        tone="warning"
        surface="solid"
        title="Plain HTTP on a private network"
        description="Traffic is not encrypted."
        aria-label="Private network security"
        className="mt-3"
        trailing={<button onClick={onToggle}>Allow insecure HTTP</button>}
      />,
    );
    const notice = screen.getByLabelText('Private network security');
    expect(ref.current).toBe(notice);
    expect(notice).toHaveClass('bb-feedback', 'border-0', 'mt-3');
    expect(notice).toHaveAttribute('data-tone', 'warning');
    expect(notice).toHaveAttribute('data-surface', 'solid');
    expect(notice.style.boxShadow).toBe('');
    expect(screen.getByText('Traffic is not encrypted.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Allow insecure HTTP' }));
    expect(onToggle).toHaveBeenCalledOnce();
  });

  it('defaults every tone to auto and lets critical actions explicitly choose solid', () => {
    const { rerender } = render(<ActionNotice tone="success" title="Ready" />);
    const notice = screen.getByText('Ready').closest('.bb-feedback');
    expect(notice).toHaveAttribute('data-surface', 'auto');
    rerender(<ActionNotice tone="warning" title="Confirm before proceeding" />);
    expect(screen.getByText('Confirm before proceeding').closest('.bb-feedback')).toHaveAttribute(
      'data-surface',
      'auto',
    );
    rerender(<ActionNotice tone="success" surface="solid" title="Opaque confirmation" />);
    expect(screen.getByText('Opaque confirmation').closest('.bb-feedback')).toHaveAttribute(
      'data-surface',
      'solid',
    );
  });

  it('uses the same opt-in glass API while preserving its related controls', () => {
    const onAction = vi.fn();
    render(
      <ActionNotice
        tone="success"
        surface="glass"
        title="Connection ready"
        description="Large transfers are available."
        actions={<Button onClick={onAction}>Continue</Button>}
      />,
    );
    const notice = screen.getByText('Connection ready').closest('.bb-feedback');
    expect(notice).toHaveAttribute('data-surface', 'glass');
    expect(notice).toHaveAttribute('data-tone', 'success');
    expect(notice).toHaveTextContent('Large transfers are available.');
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onAction).toHaveBeenCalledOnce();
  });

  it('keeps destructive actions within the same red surface and preserves disabled state', () => {
    const deleteFile = vi.fn();
    render(
      <ActionNotice
        tone="error"
        surface="solid"
        title="Permanently delete source file?"
        actions={
          <>
            <Button variant="raised">Cancel</Button>
            <Button tone="error" disabled onClick={deleteFile}>
              Delete permanently
            </Button>
          </>
        }
      >
        <div role="alert">The operation cannot be undone.</div>
      </ActionNotice>,
    );
    const panel = screen.getByText('Permanently delete source file?').closest('.bb-feedback');
    expect(panel).toHaveClass('border-0', 'bb-feedback');
    expect(panel).toHaveAttribute('data-tone', 'error');
    expect(panel).toHaveAttribute('data-surface', 'solid');
    const actions = screen.getByRole('button', { name: 'Cancel' }).parentElement;
    expect(actions).toHaveClass('justify-end');
    const confirm = screen.getByRole('button', { name: 'Delete permanently' });
    expect(confirm).toBeDisabled();
    fireEvent.click(confirm);
    expect(deleteFile).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('can compose recovery information and grouped actions without extra cards', () => {
    render(
      <ActionNotice
        title="Recovery required"
        tone="neutral"
        surface="solid"
        actions={<Button>Retry verification</Button>}
      >
        <div className="divide-y divide-white/[0.07]">
          <div>Missing mesh</div>
          <div>Corrupt mesh</div>
        </div>
      </ActionNotice>,
    );
    const notice = screen.getByText('Recovery required').closest('.bb-feedback');
    expect(notice).toHaveClass('border-0');
    expect(screen.getByText('Missing mesh')).toBeInTheDocument();
    expect(screen.getByText('Corrupt mesh')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry verification' })).toBeInTheDocument();
  });
});
