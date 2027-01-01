import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ToastAction, ToastSurface, type ToastSurfaceTone } from '../src';

const tones: ToastSurfaceTone[] = ['neutral', 'success', 'warning', 'error', 'info'];

describe('ToastSurface', () => {
  it.each(tones)('uses shared $tone semantic styling', (tone) => {
    render(<ToastSurface tone={tone} title="Notification" />);
    const surface = screen.getByText('Notification').closest('aside');
    expect(surface).toHaveClass(
      'bb-feedback',
      'bb-toast-surface',
      'rounded-xl',
      'border-0',
      'backdrop-blur-xl',
      'transition-colors',
      'duration-200',
    );
    expect(surface).toHaveAttribute('data-tone', tone);
    expect(surface).not.toHaveAttribute('data-surface');
    expect(surface).not.toHaveClass('shadow-xl', 'shadow-2xl', 'ring-1');
    expect(surface?.style.boxShadow).toBe('');
    expect(surface?.style.getPropertyValue('--tw-bg-opacity')).toBe('');
  });

  it('renders icon, title, description and actions with a right-aligned footer', () => {
    const primary = vi.fn();
    const later = vi.fn();
    render(
      <ToastSurface
        role="status"
        tone="warning"
        title="Update Ready"
        description="Blackboard Studio"
        icon={<span data-testid="decorative-icon">Icon</span>}
        actions={
          <>
            <ToastAction onClick={later}>Later</ToastAction>
            <ToastAction variant="primary" onClick={primary}>
              Restart
            </ToastAction>
          </>
        }
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Blackboard Studio');
    expect(screen.getByTestId('decorative-icon').parentElement).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    expect(screen.getByRole('status').querySelector('[data-toast-actions]')).toHaveClass(
      'justify-end',
    );
    expect(screen.queryByRole('button', { name: /dismiss/i })).toBeNull();
    expect(screen.getByRole('button', { name: 'Restart' })).toHaveClass('bg-white/[0.13]');
    fireEvent.click(screen.getByRole('button', { name: 'Later' }));
    fireEvent.click(screen.getByRole('button', { name: 'Restart' }));
    expect(later).toHaveBeenCalledOnce();
    expect(primary).toHaveBeenCalledOnce();
  });

  it('keeps the dismiss action independent of the right-aligned footer', () => {
    const dismiss = vi.fn();
    render(
      <ToastSurface
        title="Update Ready"
        onDismiss={dismiss}
        dismissLabel="Dismiss update"
        actions={<ToastAction>Restart</ToastAction>}
      />,
    );
    const surface = screen.getByText('Update Ready').closest('aside');
    expect(surface?.querySelector('[data-toast-actions]')).toHaveClass('justify-end');
    const close = screen.getByRole('button', { name: 'Dismiss update' });
    expect(close).toHaveClass(
      'absolute',
      'top-2.5',
      'right-2.5',
      'bb-action-surface',
      'bb-button-ghost',
    );
    fireEvent.click(close);
    expect(dismiss).toHaveBeenCalledOnce();
  });

  it('supports persistent accessible error toasts without dismiss or timeout', () => {
    const ref = createRef<HTMLElement>();
    render(
      <ToastSurface
        ref={ref}
        tone="error"
        role="alert"
        aria-label="Project save failed"
        title="Project save was not confirmed"
        description="Quota exceeded"
        className="max-w-lg"
        style={{ boxShadow: 'none' }}
        actions={<ToastAction variant="primary">Retry save</ToastAction>}
      >
        Keep this tab open.
      </ToastSurface>,
    );
    const alert = screen.getByRole('alert', { name: 'Project save failed' });
    expect(ref.current).toBe(alert);
    expect(alert).toHaveClass('max-w-lg');
    expect(alert.style.boxShadow).toBe('none');
    expect(alert).toHaveTextContent('Keep this tab open.');
    expect(alert).toHaveTextContent('Quota exceeded');
    expect(screen.queryByRole('button', { name: /dismiss/i })).toBeNull();
  });

  it('forwards native button props and preserves an explicit submit type', () => {
    const click = vi.fn();
    const buttonRef = createRef<HTMLButtonElement>();
    render(
      <ToastAction type="submit" ref={buttonRef} data-testid="action" onClick={click}>
        Retry
      </ToastAction>,
    );
    expect(screen.getByTestId('action')).toHaveAttribute('type', 'submit');
    expect(buttonRef.current).toBe(screen.getByRole('button', { name: 'Retry' }));
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(click).toHaveBeenCalledOnce();
  });
});
