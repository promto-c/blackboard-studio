import { fireEvent, render, screen } from '@testing-library/react';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { BadgeButton, CollapsibleSection } from '../src';

describe('CollapsibleSection', () => {
  it('supports uncontrolled state and maintained trigger/panel relationships', () => {
    render(
      <CollapsibleSection title="Transform" defaultOpen={false}>
        <p>Transform settings</p>
      </CollapsibleSection>,
    );
    const trigger = screen.getByRole('button', { name: 'Transform' });
    expect(trigger.firstElementChild?.tagName.toLowerCase()).toBe('svg');
    expect(trigger.querySelectorAll('svg')).toHaveLength(1);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Transform settings')).toBeNull();

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const panel = screen.getByText('Transform settings').parentElement;
    expect(panel?.parentElement?.id).toBe(trigger.getAttribute('aria-controls'));
  });

  it('keeps the leading chevron when displaying right-aligned header metadata', () => {
    render(
      <CollapsibleSection
        title="Workflow Inputs"
        headerMeta={<span>3 available · 2 shown · 1 ready</span>}
        defaultOpen={false}
      >
        Ports
      </CollapsibleSection>,
    );
    const trigger = screen.getByRole('button', { name: 'Workflow Inputs' });
    expect(trigger).toHaveAccessibleDescription('3 available · 2 shown · 1 ready');
    expect(trigger.firstElementChild?.tagName.toLowerCase()).toBe('svg');
    expect(trigger.querySelectorAll('svg')).toHaveLength(1);
    const summary = screen.getByText('3 available · 2 shown · 1 ready');
    expect(summary.parentElement).toHaveClass('ml-auto', 'text-right');
    expect(trigger.lastElementChild).toBe(summary.parentElement);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(summary);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Ports')).toBeInTheDocument();
  });

  it('places an independent title accessory before metadata and trailing actions', () => {
    const onHelp = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <CollapsibleSection
        title="HDR encoding"
        defaultOpen={false}
        headerMeta="Signed asinh"
        titleAccessory={<button onClick={onHelp}>Help</button>}
        action={<button>Reset</button>}
        onOpenChange={onOpenChange}
      >
        Bounds
      </CollapsibleSection>,
    );
    const trigger = screen.getByRole('button', { name: 'HDR encoding' });
    const help = screen.getByRole('button', { name: 'Help' });
    const summary = screen.getByText('Signed asinh');
    expect(trigger.nextElementSibling).toContainElement(help);
    expect(trigger).toContainElement(summary);
    expect(trigger).toHaveClass('col-span-full');
    expect(trigger.parentElement?.nextElementSibling).toContainElement(
      screen.getByRole('button', { name: 'Reset' }),
    );
    expect(trigger).toHaveAccessibleDescription('Signed asinh');
    expect(trigger).not.toContainElement(help);
    fireEvent.click(help);
    expect(onHelp).toHaveBeenCalledOnce();
    expect(onOpenChange).not.toHaveBeenCalled();
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(onOpenChange).toHaveBeenCalledWith(true);
    fireEvent.click(summary);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('keeps the inspector menu independent from normal-case disclosure', () => {
    const configure = vi.fn();
    render(
      <CollapsibleSection
        title="Camera calibration"
        appearance="inspector"
        defaultOpen={false}
        action={<BadgeButton onClick={configure}>Automatic</BadgeButton>}
      >
        Camera settings
      </CollapsibleSection>,
    );
    const disclosure = screen.getByRole('button', { name: 'Camera calibration' });
    const menu = screen.getByRole('button', { name: 'Automatic' });
    expect(disclosure).not.toContainElement(menu);
    expect(disclosure).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(menu);
    expect(configure).toHaveBeenCalledOnce();
    expect(disclosure).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(disclosure);
    expect(disclosure).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Camera settings')).toBeVisible();
  });

  it('reports controlled changes without changing until the owner updates', () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <CollapsibleSection title="Color" open={false} onOpenChange={onOpenChange}>
        Color settings
      </CollapsibleSection>,
    );
    const trigger = screen.getByRole('button', { name: 'Color' });
    fireEvent.click(trigger);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    rerender(
      <CollapsibleSection title="Color" open onOpenChange={onOpenChange}>
        Color settings
      </CollapsibleSection>,
    );
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('forwards root native props and refs and respects disabled state', () => {
    const ref = createRef<HTMLDivElement>();
    const onOpenChange = vi.fn();
    render(
      <CollapsibleSection
        ref={ref}
        data-testid="section"
        disabled
        title="Disabled section"
        onOpenChange={onOpenChange}
      >
        Disabled content
      </CollapsibleSection>,
    );
    expect(ref.current).toBe(screen.getByTestId('section'));
    const trigger = screen.getByRole('button', { name: 'Disabled section' });
    // Base UI 1.9 uses the native disabled button state rather than aria-disabled.
    expect(trigger).toBeDisabled();
    fireEvent.click(trigger);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('keeps actions independent from the disclosure trigger', () => {
    const onAction = vi.fn();
    function Harness() {
      const [open, setOpen] = useState(false);
      return (
        <CollapsibleSection
          title="Render"
          open={open}
          onOpenChange={setOpen}
          action={<button onClick={onAction}>Run expanded</button>}
          collapsedAction={<button onClick={onAction}>Run collapsed</button>}
        >
          Render settings
        </CollapsibleSection>
      );
    }
    render(<Harness />);
    fireEvent.click(screen.getByRole('button', { name: 'Run collapsed' }));
    expect(onAction).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Render' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('mounts a shared expanded and collapsed action only once', () => {
    render(
      <CollapsibleSection title="Props" action={<button>Fields</button>}>
        Properties
      </CollapsibleSection>,
    );

    expect(screen.getAllByRole('button', { name: 'Fields' })).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Props' }));
    expect(screen.getAllByRole('button', { name: 'Fields' })).toHaveLength(1);
  });

  it('uses a shared badge action independently of disclosure in either state', () => {
    const ref = createRef<HTMLButtonElement>();
    const onAction = vi.fn();
    render(
      <CollapsibleSection
        title="Controls"
        action={
          <BadgeButton ref={ref} tone="info" onClick={onAction} aria-label="Add field">
            <svg aria-hidden="true" />
            Field
          </BadgeButton>
        }
      >
        Fields
      </CollapsibleSection>,
    );

    const action = screen.getByRole('button', { name: 'Add field' });
    const disclosure = screen.getByRole('button', { name: 'Controls' });
    expect(action).toBe(ref.current);
    expect(action).toHaveAttribute('type', 'button');
    expect(action).toHaveAttribute('data-tone', 'info');
    expect(action).toHaveAttribute('data-surface', 'auto');
    expect(action).toHaveClass('bb-badge-button');
    expect(action.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');

    fireEvent.click(action);
    expect(onAction).toHaveBeenCalledOnce();
    expect(disclosure).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(disclosure);
    expect(disclosure).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getAllByRole('button', { name: 'Add field' })).toHaveLength(1);
    fireEvent.click(action);
    expect(onAction).toHaveBeenCalledTimes(2);
    expect(disclosure).toHaveAttribute('aria-expanded', 'false');
  });
});
