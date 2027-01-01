import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SegmentedControl } from '../src';

describe('SegmentedControl', () => {
  const options = [
    { value: 'all', label: 'Any' },
    { value: 'available', label: 'Available' },
    { value: 'offline', label: 'Offline' },
  ] as const;

  it('defaults to medium and retains icon-only behavior in compact sizes', () => {
    const onValueChange = vi.fn();
    const iconOptions = [
      { value: 'grid', label: 'Grid', icon: <svg data-testid="grid-icon" /> },
      { value: 'list', label: 'List', icon: <svg /> },
    ];
    render(
      <>
        <SegmentedControl aria-label="Default" iconOnly options={iconOptions} value="grid" />
        <SegmentedControl
          aria-label="Small"
          size="sm"
          iconOnly
          options={iconOptions}
          value="grid"
        />
        <SegmentedControl
          aria-label="Extra small"
          size="xs"
          iconOnly
          options={iconOptions}
          value="grid"
          onValueChange={onValueChange}
        />
      </>,
    );
    expect(screen.getByRole('radiogroup', { name: 'Default' })).toHaveAttribute('data-size', 'md');
    expect(screen.getByRole('radiogroup', { name: 'Small' })).toHaveAttribute('data-size', 'sm');
    const xs = screen.getByRole('radiogroup', { name: 'Extra small' });
    expect(xs).toHaveAttribute('data-size', 'xs');
    fireEvent.click(xs.querySelectorAll('[role="radio"]')[1]!);
    expect(onValueChange).toHaveBeenCalledWith('list');
  });

  it('centers icon-only choices without reserving hidden label space', () => {
    const onValueChange = vi.fn();
    render(
      <SegmentedControl
        aria-label="Asset layout"
        iconOnly
        options={[
          {
            value: 'grid',
            label: 'Grid',
            ariaLabel: 'Grid view',
            icon: <svg data-testid="grid-icon" />,
            displayLabel: <span className="sr-only">Grid</span>,
            trailing: <span>Unused count</span>,
          },
          {
            value: 'list',
            label: 'List',
            ariaLabel: 'List view',
            icon: <svg data-testid="list-icon" />,
          },
        ]}
        value="grid"
        onValueChange={onValueChange}
      />,
    );

    const grid = screen.getByRole('radio', { name: 'Grid view' });
    const list = screen.getByRole('radio', { name: 'List view' });
    expect(grid).toHaveAttribute('aria-checked', 'true');
    expect(grid).toContainElement(screen.getByTestId('grid-icon'));
    expect(grid.children).toHaveLength(1);
    expect(grid.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(grid).toHaveTextContent('');
    expect(grid.querySelector('.truncate')).toBeNull();
    expect(list.children).toHaveLength(1);
    expect(list).toHaveTextContent('');

    fireEvent.click(list);
    expect(onValueChange).toHaveBeenCalledWith('list');
  });

  it('exposes a controlled single-choice radio group', () => {
    const onValueChange = vi.fn();
    render(
      <SegmentedControl
        options={options}
        value="all"
        onValueChange={onValueChange}
        aria-label="Availability"
      />,
    );

    expect(screen.getByRole('radiogroup', { name: 'Availability' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Any' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'Available' })).toHaveAttribute(
      'aria-checked',
      'false',
    );

    fireEvent.click(screen.getByRole('radio', { name: 'Offline' }));
    expect(onValueChange).toHaveBeenCalledWith('offline');
  });

  it('supports uncontrolled state through the maintained radio primitive', () => {
    const onValueChange = vi.fn();
    render(
      <SegmentedControl
        options={options}
        defaultValue="all"
        onValueChange={onValueChange}
        aria-label="Availability"
      />,
    );

    const available = screen.getByRole('radio', { name: 'Available' });
    fireEvent.click(available);

    expect(onValueChange).toHaveBeenCalledWith('available');
    expect(available).toHaveAttribute('aria-checked', 'true');
  });

  it('supports arrow-key navigation without a native change-event API', async () => {
    const onValueChange = vi.fn();
    render(
      <SegmentedControl
        aria-label="Availability"
        options={[...options.slice(0, 2), { value: 'offline', label: 'Offline', disabled: true }]}
        defaultValue="all"
        onValueChange={onValueChange}
      />,
    );

    const all = screen.getByRole('radio', { name: 'Any' });
    const available = screen.getByRole('radio', { name: 'Available' });
    all.focus();
    fireEvent.keyDown(all, { key: 'ArrowRight', code: 'ArrowRight' });

    await waitFor(() => expect(available).toHaveAttribute('aria-checked', 'true'));
    expect(onValueChange).toHaveBeenCalledWith('available');
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it('supports accessible trailing counts within recessed segments', () => {
    const onValueChange = vi.fn();
    render(
      <SegmentedControl
        aria-label="Job scope"
        options={[
          { value: 'project', label: 'Project', ariaLabel: 'Jobs in this project' },
          {
            value: 'all',
            label: 'All',
            ariaLabel: 'All jobs, 2 active elsewhere',
            trailing: <span aria-hidden="true">2</span>,
          },
        ]}
        value="project"
        onValueChange={onValueChange}
      />,
    );

    const group = screen.getByRole('radiogroup', { name: 'Job scope' });
    const project = screen.getByRole('radio', { name: 'Jobs in this project' });
    const all = screen.getByRole('radio', { name: 'All jobs, 2 active elsewhere' });
    expect(group).toHaveClass('bg-black/20', 'rounded-[10px]');
    expect(project).toHaveClass('bg-white/[0.085]', 'border-0', 'text-gray-100');
    expect(project).not.toHaveAttribute('title');
    expect(all).toHaveClass('bg-transparent', 'border-0');
    expect(all).toHaveTextContent('All2');
    fireEvent.click(all);
    expect(onValueChange).toHaveBeenCalledWith('all');
  });

  it('defaults to the depth-2 recessed track with lifted neutral selection', () => {
    const onValueChange = vi.fn();
    render(
      <SegmentedControl
        aria-label="Library filter"
        value="all"
        onValueChange={onValueChange}
        options={[
          {
            value: 'all',
            label: 'All sources',
            displayLabel: (
              <>
                <span className="sm:hidden">All</span>
                <span className="hidden sm:inline">All sources</span>
              </>
            ),
          },
          { value: 'available', label: 'Available' },
        ]}
      />,
    );

    const group = screen.getByRole('radiogroup', { name: 'Library filter' });
    const all = screen.getByRole('radio', { name: 'All sources' });
    expect(group).toHaveClass('bb-segmented-control');
    expect(group).not.toHaveAttribute('style');
    expect(all).toHaveAttribute('aria-checked', 'true');
    expect(all.className).toContain('bb-soft-surface-elevation');
    expect(all).toHaveTextContent('AllAll sources');
    expect(all).not.toHaveClass('bg-primary-500/15');
    fireEvent.click(screen.getByRole('radio', { name: 'Available' }));
    expect(onValueChange).toHaveBeenCalledWith('available');
  });

  it('keeps caller-supplied inline style overrides without restating CSS-owned shadows', () => {
    render(
      <SegmentedControl
        options={options}
        aria-label="Override styling"
        style={{ boxShadow: 'none' }}
      />,
    );
    const group = screen.getByRole('radiogroup', { name: 'Override styling' });
    expect(group).toHaveClass('bb-segmented-control');
    expect(group).toHaveStyle({ boxShadow: 'none' });
  });

  it('fills the available track width with equally sized segments when requested', () => {
    render(
      <SegmentedControl
        aria-label="Layout"
        layout="fill"
        options={[
          { value: 'list', label: 'List' },
          { value: 'grid', label: 'Grid' },
        ]}
        value="list"
      />,
    );
    expect(screen.getByRole('radiogroup', { name: 'Layout' })).toHaveClass('w-full');
    expect(screen.getByRole('radio', { name: 'List' })).toHaveClass('flex-1', 'min-w-0');
    expect(screen.getByRole('radio', { name: 'Grid' })).toHaveClass('flex-1', 'min-w-0');
  });

  it('keeps numeric choices typed as numbers', () => {
    const onValueChange = vi.fn();
    render(
      <SegmentedControl
        aria-label="History limit"
        options={[
          { value: 10, label: 'Ten' },
          { value: 20, label: 'Twenty' },
        ]}
        value={10}
        onValueChange={onValueChange}
      />,
    );
    fireEvent.click(screen.getByRole('radio', { name: 'Twenty' }));
    expect(onValueChange).toHaveBeenCalledWith(20);
    expect(typeof onValueChange.mock.calls[0][0]).toBe('number');
  });

  it('renders option icons and descriptions without changing accessible labels', () => {
    render(
      <SegmentedControl
        aria-label="Scene size mode"
        options={[
          {
            value: 'scene',
            label: 'Keep Scene',
            icon: <svg data-testid="scene-icon" />,
            description: '3840 × 2160',
            ariaLabel: 'Keep Scene, 3840 by 2160',
          },
        ]}
        value="scene"
      />,
    );

    expect(screen.getByRole('radiogroup', { name: 'Scene size mode' })).toBeTruthy();
    const option = screen.getByRole('radio', { name: 'Keep Scene, 3840 by 2160' });
    expect(option.querySelector('[aria-hidden="true"] [data-testid="scene-icon"]')).toBeTruthy();
    expect(screen.getByText('3840 × 2160')).toBeTruthy();
  });

  it('respects disabled options and forwards form/native group props', () => {
    const onValueChange = vi.fn();
    render(
      <form aria-label="Selection form">
        <SegmentedControl
          options={[...options.slice(0, 2), { value: 'offline', label: 'Offline', disabled: true }]}
          defaultValue="all"
          name="availability"
          data-testid="availability-group"
          onValueChange={onValueChange}
          aria-label="Availability"
        />
      </form>,
    );

    expect(screen.getByTestId('availability-group')).toHaveAttribute('role', 'radiogroup');
    const offline = screen.getByRole('radio', { name: 'Offline' });
    expect(offline).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(offline);
    expect(onValueChange).not.toHaveBeenCalledWith('offline');
    const form = screen.getByRole('form', { name: 'Selection form' }) as HTMLFormElement;
    expect(new FormData(form).get('availability')).toBe('all');
    fireEvent.click(screen.getByRole('radio', { name: 'Available' }));
    expect(new FormData(form).get('availability')).toBe('available');
  });
});
