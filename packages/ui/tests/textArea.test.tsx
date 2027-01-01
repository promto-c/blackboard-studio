import { fireEvent, render, screen } from '@testing-library/react';
import { createRef, type ChangeEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { TextArea } from '../src';

describe('TextArea', () => {
  it('uses the shared recessed well while keeping native resize and change behavior', () => {
    const ref = createRef<HTMLTextAreaElement>();
    const onChange = vi.fn((event: ChangeEvent<HTMLTextAreaElement>) => event.currentTarget.value);
    render(
      <TextArea
        ref={ref}
        aria-label="Personal note"
        placeholder="Write a note"
        rows={3}
        defaultValue="Original"
        onChange={onChange}
        className="min-h-[120px]"
      />,
    );
    const input = screen.getByRole('textbox', { name: 'Personal note' });
    expect(input).toBe(ref.current);
    expect(input).toHaveClass('bb-recessed-multiline-surface', 'rounded-[8px]', 'border-0');
    expect(input).toHaveClass('resize-y', 'min-h-[120px]');
    expect(input).toHaveAttribute('rows', '3');
    fireEvent.change(input, { target: { value: 'Updated note' } });
    expect(input).toHaveValue('Updated note');
    expect(onChange).toHaveBeenCalledOnce();
    expect(onChange).toHaveReturnedWith('Updated note');
  });

  it('reports semantic changes only after uncancelled native change events', () => {
    const onValueChange = vi.fn();
    const onChange = vi.fn();
    const { rerender } = render(
      <TextArea
        aria-label="Draft"
        defaultValue="Initial"
        onChange={onChange}
        onValueChange={onValueChange}
      />,
    );
    const input = screen.getByRole('textbox', { name: 'Draft' });
    fireEvent.change(input, { target: { value: 'Updated' } });
    expect(onChange).toHaveBeenCalledOnce();
    expect(onValueChange).toHaveBeenCalledWith('Updated');
    rerender(
      <TextArea
        aria-label="Draft"
        defaultValue="Initial"
        onChange={(event) => event.preventDefault()}
        onValueChange={onValueChange}
      />,
    );
    fireEvent.change(input, { target: { value: 'Cancelled' } });
    expect(onValueChange).toHaveBeenCalledOnce();
  });

  it('preserves controlled values, form submission, and disabled/invalid state', () => {
    const { container } = render(
      <form>
        <TextArea
          name="description"
          aria-label="Description"
          value="review draft"
          onChange={() => undefined}
          aria-invalid="true"
          readOnly
        />
        <TextArea aria-label="Disabled notes" disabled rows={2} />
      </form>,
    );
    const description = screen.getByRole('textbox', { name: 'Description' });
    expect(description).toHaveValue('review draft');
    expect(description).toHaveAttribute('aria-invalid', 'true');
    expect(description).toHaveAttribute('readonly');
    expect(new FormData(container.querySelector('form')!).get('description')).toBe('review draft');
    expect(screen.getByRole('textbox', { name: 'Disabled notes' })).toBeDisabled();
  });
});
