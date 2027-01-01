import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  Badge,
  BadgeButton,
  Button,
  Field,
  IconButton,
  Spinner,
  SplitControl,
  SplitControlAction,
  Switch,
  ToggleButton,
} from '../src';
import { FieldHeader } from '../src/FieldHeader';

function TestIcon() {
  return <span aria-hidden="true">+</span>;
}

describe('basic component native contracts', () => {
  it('forwards Button native props, refs, variants, and selected state', () => {
    const ref = createRef<HTMLButtonElement>();
    const onClick = vi.fn();
    render(
      <Button
        ref={ref}
        data-analytics-id="refresh"
        selected
        size="sm"
        tone="accent"
        onClick={onClick}
      >
        Refresh
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Refresh' });
    expect(ref.current).toBe(button);
    expect(button).toHaveAttribute('data-analytics-id', 'refresh');
    expect(button).toHaveAttribute('data-selected');
    expect(button.className).toContain('bb-control-button');
    expect(button).toHaveClass('bb-control-sm', 'min-h-7', 'gap-1', 'px-2.5', 'text-[11px]');
    expect(button.className).toContain('bb-action-tone-accent');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('defaults to soft, neutral and native button semantics without explicit props', () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('data-variant', 'soft');
    expect(button).toHaveAttribute('data-tone', 'neutral');
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveClass('bb-button-soft', 'min-h-8', 'gap-1.5', 'px-2.5', 'text-xs');
  });

  it('keeps tone and appearance independent across every supported combination', () => {
    const variants = ['soft', 'raised', 'solid', 'outline', 'ghost'] as const;
    const tones = ['neutral', 'accent', 'warning', 'error', 'success', 'info'] as const;
    const { rerender } = render(<Button>Action</Button>);
    for (const variant of variants) {
      for (const tone of tones) {
        rerender(
          <Button variant={variant} tone={tone}>
            Action
          </Button>,
        );
        const button = screen.getByRole('button', { name: 'Action' });
        expect(button).toHaveClass('bb-button-' + variant);
        expect(button).toHaveAttribute('data-tone', tone);
        expect(button).toHaveAttribute('data-variant', variant);
        if (tone !== 'neutral') expect(button).toHaveClass('bb-action-tone-' + tone);
      }
    }
  });

  it('maps the raised Button variant to its shared surface', () => {
    render(
      <Button variant="raised" size="sm">
        Install
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Install' });
    expect(button).toHaveClass('bb-button-raised');
  });

  it('renders a native badge-style action without entering the glass control system', () => {
    const ref = createRef<HTMLButtonElement>();
    const onClick = vi.fn();
    render(
      <BadgeButton ref={ref} onClick={onClick} aria-label="Install app">
        <TestIcon />
        Install
      </BadgeButton>,
    );

    const button = screen.getByRole('button', { name: 'Install app' });
    expect(ref.current).toBe(button);
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveClass(
      'border-0',
      'rounded-md',
      'bb-feedback',
      'bb-badge-button',
      'text-[10px]',
      'focus-visible:ring-2',
    );
    expect(button).not.toHaveClass('bb-control-button', 'bb-button-soft');
    expect(button).toHaveAttribute('data-surface', 'auto');
    expect(button.style.boxShadow).toBe('');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('keeps raised variant independent from solid material without changing defaults', () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <BadgeButton surface="solid" variant="raised" onClick={onClick}>
        <svg aria-hidden="true" />
        Choose
      </BadgeButton>,
    );
    const button = screen.getByRole('button', { name: 'Choose' });
    expect(button).toHaveAttribute('data-surface', 'solid');
    expect(button).toHaveAttribute('data-variant', 'raised');
    expect(button).toHaveAttribute('data-tone', 'neutral');
    expect(button).toHaveClass('bb-feedback', 'bb-badge-button', 'border-0');
    expect(button.style.boxShadow).toBe('');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();

    rerender(<BadgeButton>Choose</BadgeButton>);
    expect(button).toHaveAttribute('data-surface', 'auto');
    expect(button).toHaveAttribute('data-variant', 'soft');
    expect(button.style.boxShadow).toBe('');
  });

  it('uses canonical auto material without affecting static badges', () => {
    const { rerender } = render(
      <BadgeButton tone="info" aria-label="Install app">
        Install
      </BadgeButton>,
    );
    let button = screen.getByRole('button', { name: 'Install app' });
    expect(button).toHaveClass('bb-badge-button', 'border-0');
    expect(button).toHaveAttribute('data-tone', 'info');
    expect(button).toHaveAttribute('data-surface', 'auto');
    expect(button.style.boxShadow).toBe('');

    rerender(
      <BadgeButton tone="warning" aria-label="Restart app">
        Restart
      </BadgeButton>,
    );
    button = screen.getByRole('button', { name: 'Restart app' });
    expect(button).toHaveAttribute('data-tone', 'warning');
    expect(button).toHaveAttribute('data-surface', 'auto');
    expect(button).not.toHaveClass('bb-control-button');

    rerender(<Badge tone="warning">Warning</Badge>);
    const badge = screen.getByText('Warning');
    expect(badge).toHaveClass('bb-feedback');
    expect(badge).toHaveAttribute('data-tone', 'warning');
    expect(badge).not.toHaveClass('bb-badge-button');
  });

  it('keeps filled variants independent of material and tone', () => {
    const { rerender } = render(
      <BadgeButton variant="flat" tone="warning">
        Flat
      </BadgeButton>,
    );
    const button = screen.getByRole('button', { name: 'Flat' });
    expect(button).toHaveAttribute('data-surface', 'auto');
    expect(button).toHaveAttribute('data-variant', 'flat');
    expect(button).toHaveAttribute('data-tone', 'warning');

    rerender(
      <BadgeButton surface="glass" variant="recessed" tone="info">
        Recessed
      </BadgeButton>,
    );
    expect(button).toHaveAttribute('data-surface', 'glass');
    expect(button).toHaveAttribute('data-variant', 'recessed');
    expect(button).toHaveAttribute('data-tone', 'info');

    rerender(
      <BadgeButton surface="solid" variant="raised">
        Raised
      </BadgeButton>,
    );
    expect(button).toHaveAttribute('data-surface', 'solid');
    expect(button).toHaveAttribute('data-variant', 'raised');
  });

  it('provides transparent ghost and outlined dashed actions without elevation', () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <BadgeButton variant="ghost" onClick={onClick}>
        Cancel
      </BadgeButton>,
    );
    const button = screen.getByRole('button', { name: 'Cancel' });
    expect(button).toHaveClass('bb-badge-button', 'border-0');
    expect(button).toHaveAttribute('data-variant', 'ghost');
    expect(button).not.toHaveAttribute('data-depth');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();

    rerender(
      <BadgeButton variant="dashed" onClick={onClick}>
        Add
      </BadgeButton>,
    );
    expect(button).toHaveAttribute('data-variant', 'dashed');
    expect(button).toHaveAttribute('data-surface', 'auto');
    expect(button).toHaveAttribute('type', 'button');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(2);

    rerender(
      <BadgeButton variant="dashed" disabled>
        Add
      </BadgeButton>,
    );
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('disables badge actions without changing badge colors and supports semantic tones', () => {
    const onClick = vi.fn();
    render(
      <BadgeButton tone="warning" disabled onClick={onClick}>
        Restarting
      </BadgeButton>,
    );
    const button = screen.getByRole('button', { name: 'Restarting' });
    expect(button).toBeDisabled();
    expect(button).toHaveClass('bb-feedback', 'disabled:opacity-45');
    expect(button).toHaveAttribute('data-tone', 'warning');
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('forwards Badge span props, events, and refs', () => {
    const ref = createRef<HTMLSpanElement>();
    const onClick = vi.fn();
    render(
      <Badge ref={ref} data-analytics-id="status" onClick={onClick} tone="success">
        Ready
      </Badge>,
    );

    const badge = screen.getByText('Ready');
    expect(ref.current).toBe(badge);
    expect(badge).toHaveAttribute('data-analytics-id', 'status');
    fireEvent.click(badge);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('keeps decorative spinners hidden and supports an accessible status contract', () => {
    const ref = createRef<SVGSVGElement>();
    const { rerender } = render(<Spinner ref={ref} data-testid="spinner" />);
    const spinner = screen.getByTestId('spinner');
    expect(ref.current).toBe(spinner);
    expect(spinner).toHaveAttribute('aria-hidden', 'true');
    expect(spinner).not.toHaveAttribute('role');

    rerender(<Spinner ref={ref} aria-label="Loading project" data-testid="spinner" />);
    expect(screen.getByRole('status', { name: 'Loading project' })).not.toHaveAttribute(
      'aria-hidden',
    );
  });

  it('allows one scoped glass split surface without changing its default', () => {
    render(
      <>
        <SplitControl appearance="glass" data-testid="glass-split">
          <SplitControlAction>Sync</SplitControlAction>
        </SplitControl>
        <SplitControl data-testid="soft-split" />
      </>,
    );
    const glass = screen.getByTestId('glass-split');
    expect(glass.closest('[data-component-style="glass"]')).not.toBeNull();
    expect(glass).not.toHaveClass('bb-action-surface');
    expect(screen.getByTestId('soft-split')).toHaveClass('bb-action-surface');
  });

  it('forwards SplitControl root props and refs', () => {
    const ref = createRef<HTMLDivElement>();
    render(<SplitControl ref={ref} aria-label="Project actions" data-testid="split" />);
    const split = screen.getByTestId('split');
    expect(ref.current).toBe(split);
    expect(split).toHaveAttribute('aria-label', 'Project actions');
    expect(split).toHaveClass('rounded-lg');
  });

  it('sizes split actions from the parent density without glass geometry overrides', () => {
    const { rerender } = render(
      <SplitControl data-testid="split" density="toolbar">
        <SplitControlAction aria-label="Sync">Sync</SplitControlAction>
      </SplitControl>,
    );

    const split = screen.getByTestId('split');
    const action = screen.getByRole('button', { name: 'Sync' });
    expect(split).toHaveClass('rounded-md', 'bb-control-toolbar');
    expect(action).toHaveClass('min-h-7', 'w-7');
    expect(action).not.toHaveClass('min-h-9', 'w-9');

    rerender(
      <SplitControl data-testid="split">
        <SplitControlAction aria-label="Sync">Sync</SplitControlAction>
      </SplitControl>,
    );
    expect(split).toHaveClass('rounded-lg');
    expect(action).toHaveClass('min-h-9', 'w-9');
  });

  it('keeps selected IconButton semantics with a semantic tone', () => {
    render(
      <IconButton
        aria-pressed="true"
        icon={TestIcon}
        selected
        size="lg"
        tone="warning"
        tooltip="Snapping"
      />,
    );

    const button = screen.getByRole('button', { name: 'Snapping' });
    expect(button).toHaveAttribute('data-selected');
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveAttribute('data-tone', 'warning');
    expect(button).toHaveClass('bb-action-tone-warning');
  });

  it('keeps the compact xs icon action accessible and preserves its native click', () => {
    const Glyph = ({ className }: { className?: string }) => <svg className={className} />;
    const onClick = vi.fn();
    render(<IconButton icon={Glyph} size="xs" tooltip="Reset tracking" onClick={onClick} />);
    const button = screen.getByRole('button', { name: 'Reset tracking' });
    expect(button).toHaveClass('h-4', 'w-4');
    expect(button.querySelector('svg')).toHaveClass('h-3', 'w-3');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('retains the explicit, subtle keyboard focus outline after class merging', () => {
    render(<IconButton icon={TestIcon} tooltip="Focus action" selected />);
    const button = screen.getByRole('button', { name: 'Focus action' });
    expect(button).toHaveClass(
      'focus-visible:[outline-style:solid]',
      'focus-visible:outline-1',
      'focus-visible:outline-offset-1',
      'focus-visible:[outline-color:rgb(var(--bb-color-accent-300)/0.78)]',
      'border-0',
    );
    expect(button).not.toHaveClass('focus-visible:outline-2');
  });

  it('preserves IconButton native props, refs, disabled state, and accessible-label overrides', () => {
    const ref = createRef<HTMLButtonElement>();
    const onClick = vi.fn();
    render(
      <IconButton
        ref={ref}
        aria-label="Reset project title"
        data-analytics-id="reset-title"
        disabled
        icon={TestIcon}
        tooltip="Reset"
        onClick={onClick}
      />,
    );

    const button = screen.getByRole('button', { name: 'Reset project title' });
    expect(ref.current).toBe(button);
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('data-disabled');
    expect(button).toHaveAttribute('data-analytics-id', 'reset-title');
    expect(button.querySelector('[aria-hidden="true"]')).not.toBeNull();
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('forwards FieldHeader root props and preserves native label relationships', () => {
    const ref = createRef<HTMLDivElement>();
    const onClick = vi.fn();
    render(
      <div>
        <FieldHeader
          ref={ref}
          data-testid="field-header"
          description="Used in the project browser"
          descriptionId="project-description"
          htmlFor="project-name"
          label="Project name"
          onClick={onClick}
        />
        <input id="project-name" aria-describedby="project-description" />
      </div>,
    );

    const header = screen.getByTestId('field-header');
    expect(ref.current).toBe(header);
    expect(screen.getByText('Project name')).toHaveAttribute('for', 'project-name');
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Used in the project browser');
    fireEvent.click(header);
    expect(onClick).toHaveBeenCalledOnce();
  });
  it('does not reserve a fixed percentage of the heading for an absent description', () => {
    render(
      <>
        <FieldHeader label="Process Color Space" actions={<button type="button">Reset</button>} />
        <Field label="Output Transform" actions={<button type="button">Clear</button>}>
          <input aria-label="Output Transform" />
        </Field>
        <Switch label="Enable Semantic Tracking Context" checked onCheckedChange={() => {}} />
      </>,
    );

    for (const label of [
      'Process Color Space',
      'Output Transform',
      'Enable Semantic Tracking Context',
    ]) {
      const heading = screen.getByText(label);
      expect(heading).toHaveClass('min-w-0', 'max-w-full', 'flex-[0_1_auto]', 'truncate');
      expect(heading).not.toHaveClass('max-w-[45%]', 'shrink-0');
      expect(heading).toHaveAttribute('title', label);
    }
    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
  });

  it('shares constrained heading space between both intrinsically sized texts', () => {
    render(
      <>
        <FieldHeader label="Process Color Space" description="Short hint" />
        <Field label="Output Transform" description="Reference display settings">
          <input aria-label="Output Transform" />
        </Field>
      </>,
    );

    for (const label of ['Process Color Space', 'Output Transform']) {
      expect(screen.getByText(label)).toHaveClass('flex-[0_1_auto]', 'truncate');
    }
    for (const description of ['Short hint', 'Reference display settings']) {
      const text = screen.getByText(description);
      expect(text).toHaveClass('flex-[1_1_0%]', 'truncate');
      expect(text).toHaveAttribute('title', description);
    }
  });
});

describe('ToggleButton', () => {
  it('supports a text-only compact inline presentation', () => {
    render(<ToggleButton label="Video" pressed size="sm" />);

    const button = screen.getByRole('button', { name: 'Video' });
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button.className).toContain('bb-control-toolbar');
    expect(button.querySelector('span')).toHaveTextContent('Video');
  });

  it('reports controlled pressed changes while preserving native button events and refs', () => {
    const ref = createRef<HTMLButtonElement>();
    const onClick = vi.fn();
    const onPressedChange = vi.fn();
    render(
      <ToggleButton
        ref={ref}
        data-analytics-id="overlay"
        icon={<TestIcon />}
        label="Overlay"
        pressed={false}
        onClick={onClick}
        onPressedChange={onPressedChange}
      />,
    );
    const button = screen.getByRole('button', { name: 'Overlay' });
    expect(ref.current).toBe(button);
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(button).toHaveAttribute('data-analytics-id', 'overlay');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
    expect(onPressedChange).toHaveBeenCalledWith(true);
    expect(button).toHaveAttribute('aria-pressed', 'false');
  });

  it('supports uncontrolled pressed state and disabled behavior', () => {
    const onPressedChange = vi.fn();
    const onDisabledPressedChange = vi.fn();
    render(
      <div>
        <ToggleButton
          layout="tile"
          defaultPressed={false}
          icon={<TestIcon />}
          label="Guides"
          onPressedChange={onPressedChange}
        />
        <ToggleButton
          layout="tile"
          disabled
          icon={<TestIcon />}
          label="Disabled guides"
          pressed={false}
          onPressedChange={onDisabledPressedChange}
        />
      </div>,
    );
    const button = screen.getByRole('button', { name: 'Guides' });
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveAttribute('data-pressed');
    expect(onPressedChange).toHaveBeenCalledWith(true);

    fireEvent.click(screen.getByRole('button', { name: 'Disabled guides' }));
    expect(onDisabledPressedChange).not.toHaveBeenCalled();
  });
});
