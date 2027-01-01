import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppStatusPopover, AppStatusSummary } from '../src';
describe('App status shared presentation', () => {
  it('has accessible trigger, passive dot, and custom panel slot', () => {
    const { container } = render(
      <AppStatusPopover label="Update ready" tone="warning">
        <span>Custom data</span>
      </AppStatusPopover>,
    );
    expect(container.querySelector('[data-app-status-tone="warning"]')).toBeInTheDocument();
    const trigger = screen.getByRole('button', { name: 'Update ready' });
    expect(trigger).toHaveClass('bb-button-ghost', 'border-0', 'h-6', 'w-6');
    expect(trigger).not.toHaveClass('rounded-full', 'glass-component');
    fireEvent.click(trigger);
    expect(screen.getByText('Custom data')).toBeInTheDocument();
  });
  it('supports a larger glyph without changing the trigger footprint', () => {
    render(
      <AppStatusPopover label="Install app available" iconSize="lg">
        <span>Install</span>
      </AppStatusPopover>,
    );
    const trigger = screen.getByRole('button', { name: 'Install app available' });
    expect(trigger).toHaveClass('h-6', 'w-6');
    expect(trigger.querySelector('span')).toHaveClass('h-5', 'w-5');
  });
  it('only invokes restart via explicit button and leaves lifecycle to caller', () => {
    const onRestart = vi.fn(),
      onInstall = vi.fn(),
      onCheck = vi.fn();
    render(
      <AppStatusSummary
        title="Update ready"
        description="New version"
        version="1.0.0"
        updateReady
        canInstall
        showCheck
        onRestart={onRestart}
        onInstall={onInstall}
        onCheck={onCheck}
      />,
    );
    expect(screen.getByText('v1.0.0')).toHaveClass('font-mono', 'text-[10px]', 'text-gray-500');
    expect(onRestart).not.toHaveBeenCalled();
    const group = screen.getByRole('group', { name: 'App actions' });
    const install = screen.getByRole('button', { name: 'Install app' });
    const restart = screen.getByRole('button', { name: 'Restart to update' });
    expect(Array.from(group.querySelectorAll('button'))).toEqual([install, restart]);
    expect(install).toHaveAttribute('data-tone', 'neutral');
    expect(restart).toHaveAttribute('data-tone', 'warning');
    expect(screen.queryByRole('button', { name: 'Check updates' })).not.toBeInTheDocument();
    fireEvent.click(restart);
    expect(onRestart).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: 'Install app' }));
    expect(onInstall).toHaveBeenCalledOnce();
  });
  it('makes install primary without an update, with check as a preceding secondary action', () => {
    const onCheck = vi.fn();
    const onInstall = vi.fn();
    render(
      <AppStatusSummary
        title="Install app available"
        description="Offline ready"
        canInstall
        showCheck
        onRestart={vi.fn()}
        onInstall={onInstall}
        onCheck={onCheck}
      />,
    );
    const group = screen.getByRole('group', { name: 'App actions' });
    const check = screen.getByRole('button', { name: 'Check updates' });
    const install = screen.getByRole('button', { name: 'Install app' });
    expect(Array.from(group.querySelectorAll('button'))).toEqual([check, install]);
    expect(install).toHaveAttribute('data-tone', 'info');
    fireEvent.click(check);
    fireEvent.click(install);
    expect(onCheck).toHaveBeenCalledOnce();
    expect(onInstall).toHaveBeenCalledOnce();
  });
  it('disables restart while busy, and prevents install during an applying update', () => {
    const props = {
      title: 'Update ready',
      description: 'Finish your work',
      updateReady: true,
      canInstall: true,
      onRestart: vi.fn(),
      onInstall: vi.fn(),
      onCheck: vi.fn(),
    };
    const { rerender } = render(<AppStatusSummary {...props} restartDisabled />);
    expect(screen.getByRole('button', { name: 'Restart to update' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Install app' })).toBeEnabled();
    rerender(<AppStatusSummary {...props} applying />);
    expect(screen.getByRole('button', { name: 'Restarting…' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Install app' })).toBeDisabled();
  });
});
