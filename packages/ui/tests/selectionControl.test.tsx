import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Combobox, IconButton, Select, SelectionList } from '../src';
import { Reset } from '@bb-studio/icons';

const options = [
  { value: 'alpha', label: 'Alpha' },
  { value: 'beta', label: 'Beta' },
  { value: 'gamma', label: 'Gamma' },
];

function DropdownHarness({ disabled = false }: { disabled?: boolean }) {
  const [value, setValue] = useState<string | number>('alpha');
  return <Select value={value} items={options} onValueChange={setValue} disabled={disabled} />;
}

describe('Selection presentation contract', () => {
  it('separates minimum height, typography and content layout', () => {
    render(
      <>
        <Select aria-label="Extra small" size="xs" value="alpha" items={options} />
        <Combobox aria-label="Inline" layout="inline" value="alpha" items={options} />
        <Select aria-label="Medium" size="md" value="alpha" items={options} />
        <Combobox aria-label="Compact large" size="lg" compact value="alpha" items={options} />
        <Select aria-label="Content" size="sm" layout="content" value="alpha" items={options} />
        <Select aria-label="Full small" size="sm" value="alpha" items={options} />
      </>,
    );
    expect(screen.getByRole('combobox', { name: 'Extra small' })).toHaveClass('min-h-6');
    expect(screen.getByRole('combobox', { name: 'Inline' })).toHaveClass('min-h-6');
    expect(screen.getByRole('combobox', { name: 'Medium' })).toHaveClass('min-h-8', 'text-xs');
    expect(screen.getByRole('combobox', { name: 'Compact large' })).toHaveClass(
      'min-h-9',
      'text-[11px]',
    );
    expect(screen.getByRole('combobox', { name: 'Content' })).not.toHaveClass('w-full');
    expect(screen.getByRole('combobox', { name: 'Full small' })).toHaveClass('min-h-7', 'w-full');
  });

  it('rejects incompatible badge and inline presentation instead of silently overriding it', () => {
    // JavaScript callers can bypass the discriminated TypeScript union.
    expect(() =>
      render(
        <Select
          {...({
            items: options,
            appearance: 'badge',
            size: 'md',
          } as unknown as React.ComponentProps<typeof Select>)}
        />,
      ),
    ).toThrow('Badge selection requires');
    expect(() =>
      render(
        <Combobox
          {...({ items: options, layout: 'inline', size: 'sm' } as unknown as React.ComponentProps<
            typeof Combobox
          >)}
        />,
      ),
    ).toThrow('Inline selection requires');
    expect(() =>
      render(
        <Combobox
          {...({
            items: options,
            layout: 'inline',
            appearance: 'glass',
          } as unknown as React.ComponentProps<typeof Combobox>)}
        />,
      ),
    ).toThrow('Inline selection requires');
  });
});

describe('SelectionList behavior', () => {
  it('scopes the explicit glass dropdown without changing ordinary dropdowns', () => {
    const changed = vi.fn();
    render(
      <>
        <Combobox
          aria-label="Branch"
          size="sm"
          layout="content"
          appearance="glass"
          value="alpha"
          items={options}
          onValueChange={changed}
        />
        <Combobox aria-label="Ordinary" size="sm" layout="content" value="alpha" items={options} />
      </>,
    );
    const branch = screen.getByRole('combobox', { name: 'Branch' });
    const ordinary = screen.getByRole('combobox', { name: 'Ordinary' });
    expect(branch.closest('[data-component-style]')).toHaveAttribute(
      'data-component-style',
      'glass',
    );
    expect(branch).not.toHaveClass('bb-action-surface');
    expect(ordinary).toHaveClass('bb-action-surface');
    expect(ordinary.closest('[data-component-style="glass"]')).toBeNull();
    fireEvent.keyDown(branch, { key: 'ArrowDown' });
    expect(changed).toHaveBeenCalledWith('beta');
  });

  it('keeps heading actions focusable and separate from option selection', () => {
    const onReset = vi.fn();
    const onValueChange = vi.fn();
    render(
      <SelectionList
        label="Display"
        value="alpha"
        items={options}
        onValueChange={onValueChange}
        actions={
          <IconButton icon={Reset} tooltip="Reset display" variant="plain" onClick={onReset} />
        }
      />,
    );

    const reset = screen.getByRole('button', { name: 'Reset display' });
    expect(screen.getByRole('listbox', { name: 'Display' })).not.toContainElement(reset);
    reset.focus();
    expect(reset).toHaveFocus();
    fireEvent.click(reset);
    expect(onReset).toHaveBeenCalledOnce();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole('option', { name: 'Alpha' })).toHaveAttribute('aria-selected', 'true');
  });

  it('renders sectioned rich options with the shared modern selected state', () => {
    const onValueChange = vi.fn();
    render(
      <SelectionList
        value="display-p3"
        items={[
          {
            value: 'srgb',
            label: 'sRGB - Display',
            section: 'Display',
          },
          {
            value: 'display-p3',
            label: 'Display P3 - Display',
            section: 'Display',
          },
          {
            value: 'video',
            label: 'Video (colorimetric)',
            secondaryLabel: 'ACES 2.0 display view',
            section: 'View',
          },
        ]}
        onValueChange={onValueChange}
      />,
    );

    expect(screen.getByText('Display')).toBeVisible();
    expect(screen.getByText('View')).toBeVisible();
    expect(screen.getByText('ACES 2.0 display view')).toBeVisible();
    const selected = screen.getByRole('option', { name: /Display P3 - Display/ });
    expect(selected).toHaveAttribute('aria-selected', 'true');
    expect(selected.closest('.bb-selection-list-option')).toHaveClass('bg-primary-500/15');

    fireEvent.click(screen.getByRole('option', { name: /Video/ }));
    expect(onValueChange).toHaveBeenCalledWith('video');
  });

  it('supports compact rows with trailing metadata and the shared right check', () => {
    const onValueChange = vi.fn();
    render(
      <SelectionList
        value="workflow-a"
        items={[
          { value: 'workflow-a', label: 'Workflow A', trailingLabel: 10 },
          { value: 'workflow-b', label: 'Workflow B', trailingLabel: 24 },
        ]}
        onValueChange={onValueChange}
        density="compact"
        aria-label="Workflows"
      />,
    );

    expect(screen.getByRole('listbox', { name: 'Workflows' })).toBeVisible();
    expect(screen.getByText('10')).toBeVisible();
    expect(screen.getByText('24')).toBeVisible();
    expect(screen.getByRole('option', { name: /Workflow A/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    fireEvent.click(screen.getByRole('option', { name: /Workflow B/ }));
    expect(onValueChange).toHaveBeenCalledWith('workflow-b');
  });

  it('keeps per-option actions independent from inline selection', () => {
    const onValueChange = vi.fn();
    const onKeep = vi.fn();
    render(
      <SelectionList
        value="alpha"
        items={[
          {
            value: 'alpha',
            label: 'Alpha',
            secondaryLabel: '3840×2160 · 25 fps',
            trailingAction: {
              label: 'Remove browser-local media copy',
              icon: <span>×</span>,
              content: 'Remove local',
              restingIcon: <span>●</span>,
              restingContent: 'Local copy',
              onSelect: onKeep,
            },
          },
          { value: 'beta', label: 'Beta' },
        ]}
        onValueChange={onValueChange}
        density="compact"
      />,
    );

    const action = screen.getByRole('button', { name: 'Remove browser-local media copy' });
    expect(action).toHaveAttribute('data-has-resting-state', '');
    expect(screen.getByText('Local copy')).toBeInTheDocument();
    expect(screen.getByText('Remove local')).toBeInTheDocument();
    fireEvent.click(action);

    expect(onKeep).toHaveBeenCalledOnce();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole('option', { name: /Alpha/ })).toHaveAttribute('aria-selected', 'true');
  });

  it('exposes row menu actions from both right-click and the vertical-dots button', async () => {
    const onClear = vi.fn();
    const onRemove = vi.fn();
    render(
      <SelectionList
        value="alpha"
        items={[
          {
            value: 'alpha',
            label: 'Alpha',
            menuActions: [
              { label: 'Clear cache', onSelect: onClear },
              {
                label: 'Remove source…',
                tone: 'error',
                separatorBefore: true,
                onSelect: onRemove,
              },
            ],
          },
        ]}
      />,
    );

    const option = screen.getByRole('option', { name: /Alpha/ });
    fireEvent.contextMenu(option);
    fireEvent.click(await screen.findByText('Clear cache'));
    expect(onClear).toHaveBeenCalledOnce();

    const more = screen.getByRole('button', { name: 'More actions for Alpha' });
    fireEvent.click(more);
    fireEvent.click(await screen.findByText('Remove source…'));
    expect(onRemove).toHaveBeenCalledOnce();
  });

  it('names row menus for rich labels without exposing object coercions', () => {
    const CustomLabel = () => <span>Custom project</span>;
    const menuActions = [{ label: 'Rename', onSelect: vi.fn() }];
    render(
      <SelectionList
        items={[
          {
            value: 'rich',
            label: (
              <span>
                Project <strong>Alpha</strong>
                <span aria-hidden="true">★</span>
              </span>
            ),
            menuActions,
          },
          { value: 'custom', label: <CustomLabel />, menuActions },
          { value: 'empty', label: <span aria-hidden="true">◆</span>, menuActions },
        ]}
      />,
    );

    expect(screen.getByRole('button', { name: 'More actions for Project Alpha' })).toBeVisible();
    expect(screen.getAllByRole('button', { name: /^More actions$/ })).toHaveLength(2);
  });

  it('keeps disabled inline options visible but non-interactive', () => {
    const onValueChange = vi.fn();
    render(
      <SelectionList
        value="alpha"
        items={[
          { value: 'alpha', label: 'Alpha' },
          { value: 'beta', label: 'Beta', disabled: true },
        ]}
        onValueChange={onValueChange}
      />,
    );

    const disabledOption = screen.getByRole('option', { name: 'Beta' });
    expect(disabledOption).toBeDisabled();
    fireEvent.click(disabledOption);
    expect(onValueChange).not.toHaveBeenCalled();
  });
});

describe('Select behavior', () => {
  it('reuses BadgeButton geometry and surface for compact toolbar dropdowns', () => {
    const onChange = vi.fn();
    render(
      <>
        <Select
          aria-label="Badge sort"
          size="sm"
          appearance="badge"
          value="alpha"
          items={options}
          onValueChange={onChange}
        />
        <Select
          aria-label="Default sort"
          size="sm"
          layout="content"
          value="alpha"
          items={options}
        />
      </>,
    );

    const badge = screen.getByRole('combobox', { name: 'Badge sort' });
    expect(badge).toHaveClass('bb-feedback', 'bb-badge-button', 'h-7', 'w-full');
    expect(badge).not.toHaveClass('bb-dropdown-surface', 'bb-dropdown-trigger');
    expect(badge).toHaveAttribute('data-appearance', 'badge');
    expect(badge).toHaveAttribute('data-variant', 'soft');
    expect(badge).toHaveAttribute('data-tone', 'neutral');
    expect(badge).toHaveAttribute('data-surface', 'auto');
    expect(screen.getByRole('combobox', { name: 'Default sort' })).toHaveClass(
      'bb-dropdown-surface',
    );

    fireEvent.keyDown(badge, { key: 'ArrowDown' });
    expect(onChange).toHaveBeenCalledWith('beta');
  });

  it('opts into a recessed field without changing default Select or Combobox appearance', () => {
    const onChange = vi.fn();
    render(
      <>
        <Select
          aria-label="Recessed field"
          value="alpha"
          items={options}
          onValueChange={onChange}
          compact
          appearance="recessed"
        />
        <Select aria-label="Default field" value="alpha" items={options} />
        <Combobox
          aria-label="Recessed search"
          value="alpha"
          items={options}
          appearance="recessed"
        />
      </>,
    );
    const recessed = screen.getByRole('combobox', { name: 'Recessed field' });
    expect(recessed).toHaveAttribute('data-appearance', 'recessed');
    expect(screen.getByRole('combobox', { name: 'Recessed search' })).toHaveAttribute(
      'data-appearance',
      'recessed',
    );
    expect(screen.getByRole('combobox', { name: 'Default field' })).not.toHaveAttribute(
      'data-appearance',
    );
    fireEvent.keyDown(recessed, { key: 'ArrowDown' });
    expect(onChange).toHaveBeenCalledWith('beta');
  });

  it('selects an option and returns focus to the trigger', async () => {
    render(<DropdownHarness />);
    const trigger = screen.getByRole('combobox', { name: /Alpha/ });
    trigger.focus();

    fireEvent.click(trigger);
    const betaOption = await screen.findByRole('option', { name: /Beta/ });
    expect(screen.getByRole('listbox', { name: 'Options' })).toBeVisible();
    fireEvent.pointerDown(betaOption, { button: 0, pointerType: 'mouse' });
    fireEvent.pointerUp(betaOption, { button: 0, pointerType: 'mouse' });
    fireEvent.click(betaOption, { button: 0, detail: 1 });

    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    expect(screen.getByRole('combobox', { name: /Beta/ })).toHaveFocus();
  });

  it('preserves closed arrow selection and delegates open keyboard selection', async () => {
    render(<DropdownHarness />);
    const trigger = screen.getByRole('combobox', { name: /Alpha/ });

    fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    const betaTrigger = screen.getByRole('combobox', { name: /Beta/ });
    expect(screen.queryByRole('listbox')).toBeNull();

    fireEvent.click(betaTrigger);
    await screen.findByRole('listbox');
    const selectedOption = screen.getByRole('option', { name: /Beta/ });
    await waitFor(() => expect(selectedOption).toHaveFocus());
    fireEvent.keyDown(selectedOption, { key: 'ArrowDown' });
    fireEvent.keyDown(screen.getByRole('option', { name: /Gamma/ }), { key: 'Enter' });

    await waitFor(() => expect(screen.getByRole('combobox', { name: /Gamma/ })).toBeVisible());
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('skips disabled options during closed keyboard navigation', () => {
    const onChange = vi.fn();
    render(
      <Select
        value="alpha"
        items={[
          { value: 'alpha', label: 'Alpha' },
          { value: 'beta', label: 'Beta', disabled: true },
          { value: 'gamma', label: 'Gamma' },
        ]}
        onValueChange={onChange}
      />,
    );

    fireEvent.keyDown(screen.getByRole('combobox', { name: /Alpha/ }), { key: 'ArrowDown' });
    expect(onChange).toHaveBeenCalledWith('gamma');
  });

  it('dismisses with Escape without changing the selected value', async () => {
    render(<DropdownHarness />);
    const trigger = screen.getByRole('combobox', { name: /Alpha/ });
    trigger.focus();

    fireEvent.click(trigger);
    await screen.findByRole('listbox');
    fireEvent.keyDown(trigger, { key: 'Escape' });

    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    expect(screen.getByRole('combobox', { name: /Alpha/ })).toHaveFocus();
  });

  it('dismisses on an outside pointer interaction', async () => {
    render(<DropdownHarness />);
    fireEvent.click(screen.getByRole('combobox', { name: /Alpha/ }));
    await screen.findByRole('listbox');

    fireEvent.mouseDown(document.body, { button: 0 });
    fireEvent.mouseUp(document.body, { button: 0 });
    fireEvent.click(document.body, { button: 0 });

    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
  });

  it('does not open or change while disabled', () => {
    const onChange = vi.fn();
    render(<Select value="alpha" items={options} onValueChange={onChange} disabled />);
    const trigger = screen.getByRole('combobox', { name: /Alpha/ });

    expect(trigger).toBeDisabled();
    fireEvent.click(trigger);
    fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('generates independent listbox relationships for multiple instances', async () => {
    render(
      <div>
        <Select value="alpha" items={options} onValueChange={() => undefined} />
        <Select value="beta" items={options} onValueChange={() => undefined} />
      </div>,
    );
    const firstTrigger = screen.getByRole('combobox', { name: /Alpha/ });
    const secondTrigger = screen.getByRole('combobox', { name: /Beta/ });

    fireEvent.click(firstTrigger);
    const firstListboxId = (await screen.findByRole('listbox')).id;
    expect(firstTrigger).toHaveAttribute('aria-controls', firstListboxId);

    fireEvent.keyDown(firstTrigger, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    fireEvent.click(secondTrigger);
    const secondListbox = await screen.findByRole('listbox');
    expect(secondListbox.id).not.toBe(firstListboxId);
    expect(secondTrigger).toHaveAttribute('aria-controls', secondListbox.id);
  });

  it('preserves explicit aria-labelledby without overriding it with a selected-option name', () => {
    render(
      <>
        <span id="phase-label">Release phase</span>
        <Select aria-labelledby="phase-label" items={options} value="alpha" />
      </>,
    );
    const select = screen.getByRole('combobox', { name: 'Release phase' });
    expect(select).not.toHaveAttribute('aria-label');
    expect(select).toHaveTextContent('Alpha');
  });

  it('supports uncontrolled value and native trigger props, events, and refs', () => {
    const ref = createRef<HTMLButtonElement>();
    const onKeyDown = vi.fn();
    const onValueChange = vi.fn();
    render(
      <Select
        ref={ref}
        aria-label="Choose phase"
        data-analytics-id="phase"
        defaultValue="alpha"
        items={options}
        onKeyDown={onKeyDown}
        onValueChange={onValueChange}
      />,
    );

    const trigger = screen.getByRole('combobox', { name: 'Choose phase' });
    expect(ref.current).toBe(trigger);
    expect(trigger).toHaveAttribute('data-analytics-id', 'phase');
    fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    expect(onKeyDown).toHaveBeenCalledOnce();
    expect(onValueChange).toHaveBeenCalledWith('beta');
    expect(screen.getByRole('combobox', { name: 'Choose phase' })).toHaveTextContent('Beta');
  });

  it('participates in forms and preserves read-only behavior', () => {
    const inputRef = createRef<HTMLInputElement>();
    const onValueChange = vi.fn();
    render(
      <form data-testid="select-form">
        <Select
          aria-label="Release phase"
          defaultValue="alpha"
          inputRef={inputRef}
          items={options}
          name="phase"
          readOnly
          required
          onValueChange={onValueChange}
        />
      </form>,
    );

    const form = screen.getByTestId('select-form') as HTMLFormElement;
    expect(inputRef.current).toBeInstanceOf(HTMLInputElement);
    expect(Object.fromEntries(new FormData(form))).toEqual({ phase: 'alpha' });
    fireEvent.keyDown(screen.getByRole('combobox', { name: 'Release phase' }), {
      key: 'ArrowDown',
    });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('renders section labels without adding a search field', async () => {
    render(
      <Select
        defaultOpen
        value="srgb"
        items={[
          { value: 'srgb', label: 'sRGB - Display', section: 'Display' },
          { value: 'p3', label: 'Display P3 - Display', section: 'Display' },
          { value: 'video', label: 'Video (colorimetric)', section: 'View' },
        ]}
      />,
    );

    await screen.findByRole('listbox', { name: 'Options' });
    expect(screen.getByText('Display')).toBeVisible();
    expect(screen.getByText('View')).toBeVisible();
    expect(screen.queryByRole('combobox', { name: 'Search' })).toBeNull();
  });

  it('portals above application chrome and keeps long option content in a scroll area', async () => {
    const manyOptions = Array.from({ length: 40 }, (_, index) => ({
      value: `option-${index}`,
      label: `Option ${index + 1}`,
    }));
    render(
      <div className="relative z-[999] overflow-hidden">
        <Select defaultOpen containerClassName="w-full" items={manyOptions} />
      </div>,
    );

    const listbox = await screen.findByRole('listbox', { name: 'Options' });
    const popup = listbox.closest('[data-selection-popup]');
    const scrollArea = listbox.closest('[data-scroll-area]');
    const viewport = scrollArea?.querySelector('[data-scroll-viewport]');

    expect(popup).toHaveClass('bb-selection-popup');
    expect(popup).not.toHaveClass('w-full');
    expect(popup?.parentElement).toHaveClass('bb-selection-positioner');
    expect(scrollArea).toHaveClass('bb-selection-scroll-area');
    expect(viewport).toHaveClass('overflow-y-auto');
    expect(screen.getAllByRole('option')).toHaveLength(40);
  });
});

describe('Combobox behavior', () => {
  it('focuses the search input, filters rich option text, and selects with the keyboard', async () => {
    function SearchableHarness() {
      const [value, setValue] = useState<string | number>('alpha');
      return (
        <Combobox
          value={value}
          items={[
            { value: 'alpha', label: 'Alpha', searchText: 'first' },
            { value: 'beta', label: 'Beta', searchText: 'second' },
          ]}
          onValueChange={setValue}
          searchPlaceholder="Find an option"
        />
      );
    }

    render(<SearchableHarness />);
    fireEvent.click(screen.getByRole('combobox', { name: /Alpha/ }));
    const input = await screen.findByRole('combobox', { name: 'Find an option' });
    await waitFor(() => expect(input).toHaveFocus());
    expect(input).toHaveClass('bb-text-input', 'bb-control-compact', 'border-0');
    expect(input).toHaveAttribute('type', 'search');
    expect(screen.getByRole('status')).toBeEmptyDOMElement();

    fireEvent.change(input, { target: { value: 'second' } });
    expect(screen.queryByRole('option', { name: /Alpha/ })).toBeNull();
    const betaOption = screen.getByRole('option', { name: /Beta/ });
    await waitFor(() => expect(betaOption).toHaveAttribute('data-highlighted'));
    fireEvent.keyDown(input, { key: 'Enter' });

    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    expect(screen.getByRole('combobox', { name: /Beta/ })).toHaveFocus();
  });

  it('keeps only the matching section label when rich options are filtered', async () => {
    render(
      <Combobox
        value="alpha"
        items={[
          { value: 'alpha', label: 'Alpha', section: 'Primary' },
          { value: 'beta', label: 'Beta', section: 'Secondary' },
        ]}
        onValueChange={() => undefined}
      />,
    );

    fireEvent.click(screen.getByRole('combobox', { name: /Alpha/ }));
    const input = await screen.findByRole('combobox', { name: 'Search' });
    fireEvent.change(input, { target: { value: 'beta' } });

    expect(screen.queryByText('Primary')).toBeNull();
    expect(screen.getByText('Secondary')).toBeVisible();
    expect(screen.getByRole('option', { name: /Beta/ })).toBeVisible();
  });

  it('exposes a creatable query as the first keyboard-selectable option', async () => {
    const onCreate = vi.fn();
    render(
      <Combobox
        value="alpha"
        items={options}
        onValueChange={() => undefined}
        searchPlaceholder="Find or create"
        createOption={{
          isAvailable: (query) => !options.some((option) => option.label === query),
          label: (query) => `Create "${query}"`,
          onCreate,
        }}
      />,
    );

    fireEvent.click(screen.getByRole('combobox', { name: /Alpha/ }));
    const input = await screen.findByRole('combobox', { name: 'Find or create' });
    fireEvent.change(input, { target: { value: 'Delta' } });
    const createItem = screen.getByRole('option', { name: 'Create "Delta"' });
    await waitFor(() => expect(createItem).toHaveAttribute('data-highlighted'));
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onCreate).toHaveBeenCalledWith('Delta');
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
  });

  it('keeps trailing actions independent from option selection', async () => {
    const onChange = vi.fn();
    const onDelete = vi.fn();
    render(
      <Combobox
        value="alpha"
        items={[
          options[0],
          {
            value: 'beta',
            label: 'Beta',
            trailingAction: {
              label: 'Delete Beta',
              icon: <span>×</span>,
              onSelect: onDelete,
              tone: 'error',
            },
          },
        ]}
        onValueChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole('combobox', { name: /Alpha/ }));
    await screen.findByRole('listbox');
    fireEvent.click(screen.getByRole('button', { name: 'Delete Beta' }));

    expect(onDelete).toHaveBeenCalledOnce();
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('listbox')).toBeVisible();
  });

  it('announces an empty result and restores focus after Escape', async () => {
    render(<Combobox value="alpha" items={options} onValueChange={() => undefined} />);
    const trigger = screen.getByRole('combobox', { name: /Alpha/ });
    trigger.focus();
    fireEvent.click(trigger);
    const input = await screen.findByRole('combobox', { name: 'Search' });
    fireEvent.change(input, { target: { value: 'not present' } });

    expect(screen.getByText('No matches')).toBeVisible();
    fireEvent.keyDown(input, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    expect(trigger).toHaveFocus();
  });

  it('generates independent input/listbox relationships for multiple instances', async () => {
    render(
      <div>
        <Combobox value="alpha" items={options} onValueChange={() => undefined} />
        <Combobox value="beta" items={options} onValueChange={() => undefined} />
      </div>,
    );
    const firstTrigger = screen.getByRole('combobox', { name: /Alpha/ });
    const secondTrigger = screen.getByRole('combobox', { name: /Beta/ });

    fireEvent.click(firstTrigger);
    const firstInput = await screen.findByRole('combobox', { name: 'Search' });
    const firstListboxId = (await screen.findByRole('listbox')).id;
    expect(firstInput).toHaveAttribute('aria-controls', firstListboxId);

    fireEvent.keyDown(firstInput, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    fireEvent.click(secondTrigger);
    const secondInput = await screen.findByRole('combobox', { name: 'Search' });
    const secondListboxId = screen.getByRole('listbox').id;
    expect(secondListboxId).not.toBe(firstListboxId);
    expect(secondInput).toHaveAttribute('aria-controls', secondListboxId);
  });

  it('supports uncontrolled selection and controlled open state', async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Combobox
        aria-label="Choose searchable phase"
        defaultValue="alpha"
        items={options}
        open={false}
        onOpenChange={onOpenChange}
      />,
    );
    const trigger = screen.getByRole('combobox', { name: 'Choose searchable phase' });
    fireEvent.click(trigger);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole('listbox')).toBeNull();

    rerender(
      <Combobox
        aria-label="Choose searchable phase"
        defaultValue="alpha"
        items={options}
        open
        onOpenChange={onOpenChange}
      />,
    );
    const input = await screen.findByRole('combobox', { name: 'Search' });
    fireEvent.change(input, { target: { value: 'beta' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(screen.getByRole('combobox', { name: 'Choose searchable phase' })).toHaveTextContent(
      'Beta',
    );
  });

  it('reserves collision-safe scrolling space below the searchable header', async () => {
    render(
      <Combobox
        defaultOpen
        items={Array.from({ length: 30 }, (_, index) => ({
          value: index,
          label: `Search result ${index + 1}`,
        }))}
        popupClassName="w-72"
      />,
    );

    const listbox = await screen.findByRole('listbox', { name: 'Options' });
    const popup = listbox.closest('[data-selection-popup]');
    const scrollArea = listbox.closest('[data-scroll-area]');

    expect(popup).toHaveClass('bb-selection-popup--searchable', 'w-72');
    expect(popup?.parentElement).toHaveClass('bb-selection-positioner');
    expect(scrollArea).toHaveClass('bb-selection-scroll-area');
    expect(screen.getByRole('combobox', { name: 'Search' })).toHaveFocus();
  });
});

it('activates searchable option secondary actions from the highlighted keyboard option', async () => {
  const onAction = vi.fn(),
    onValueChange = vi.fn();
  render(
    <Combobox
      aria-label="Search assets"
      value="a"
      onValueChange={onValueChange}
      items={[
        { value: 'a', label: 'Alpha' },
        {
          value: 'b',
          label: 'Beta',
          trailingAction: { label: 'Delete Beta', icon: <span>×</span>, onSelect: onAction },
        },
      ]}
    />,
  );
  fireEvent.click(screen.getByRole('combobox', { name: 'Search assets' }));
  const input = await screen.findByRole('combobox', { name: 'Search' });
  fireEvent.change(input, { target: { value: 'Beta' } });
  await waitFor(() => expect(input).toHaveAttribute('aria-activedescendant'));
  fireEvent.keyDown(input, { key: 'Enter', altKey: true });
  expect(onAction).toHaveBeenCalledOnce();
  expect(onValueChange).not.toHaveBeenCalled();
});
