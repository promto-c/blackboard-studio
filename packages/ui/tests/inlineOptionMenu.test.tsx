import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { InlineOptionMenu } from '../src';

const options = [
  { value: 'server', label: 'Server · Full reconstruction' },
  { value: 'browser', label: 'Browser · WebGPU (POC)' },
] as const;

describe('InlineOptionMenu', () => {
  it('works without an inspector row and preserves descriptive menu choices', () => {
    const onChange = vi.fn();
    render(
      <InlineOptionMenu
        label="Engine"
        value="server"
        displayLabel="Server"
        options={options}
        onChange={onChange}
      />,
    );
    const trigger = screen.getByRole('button', { name: 'Engine: Server. Choose option' });
    expect(trigger).toHaveTextContent('Server');
    expect(trigger).not.toHaveTextContent('Full reconstruction');
    fireEvent.click(trigger);
    expect(screen.getByRole('menuitem', { name: 'Server · Full reconstruction' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    fireEvent.click(screen.getByRole('menuitem', { name: 'Browser · WebGPU (POC)' }));
    expect(onChange).toHaveBeenCalledWith('browser');
  });

  it('retains the value as noninteractive text when disabled', () => {
    const onChange = vi.fn();
    render(
      <InlineOptionMenu
        label="Engine"
        value="server"
        displayLabel="Server"
        options={options}
        onChange={onChange}
        disabled
      />,
    );
    fireEvent.click(screen.getByText('Server'));
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('menuitem')).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });
});
