import { createRef } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AutoTextArea } from '../src';

describe('AutoTextArea', () => {
  it('remeasures uncontrolled content after editing and native form reset', async () => {
    const onChange = vi.fn();
    render(
      <form>
        <AutoTextArea aria-label="Prompt" defaultValue="First" onChange={onChange} />
        <button type="reset">Reset</button>
      </form>,
    );
    const input = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Prompt' });
    Object.defineProperty(input, 'scrollHeight', {
      configurable: true,
      get: () => (input.value === 'First' ? 24 : 94),
    });
    fireEvent.change(input, { target: { value: 'More lines' } });
    expect(input).toHaveStyle({ height: '94px' });
    expect(onChange).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    await waitFor(() => expect(input).toHaveStyle({ height: '24px' }));
    expect(input).toHaveValue('First');
    expect(onChange).toHaveBeenCalledOnce();
  });

  it('forwards the textarea ref and input events while scrolling through the shared ScrollArea', () => {
    const ref = createRef<HTMLTextAreaElement>();
    const onChange = vi.fn();
    const onKeyDown = vi.fn();
    const { container } = render(
      <AutoTextArea
        ref={ref}
        aria-label="Prompt"
        value="Draft"
        minHeight={24}
        maxHeight={128}
        onChange={onChange}
        onKeyDown={onKeyDown}
      />,
    );
    const input = screen.getByRole('textbox', { name: 'Prompt' });
    const viewport = container.querySelector<HTMLElement>('[data-scroll-viewport]');
    expect(ref.current).toBe(input);
    expect(viewport).toContainElement(input);
    expect(viewport).toHaveClass('bb-scroll-area__viewport');
    expect(viewport).toHaveStyle({ maxHeight: '128px', minHeight: '24px' });
    fireEvent.change(input, { target: { value: 'Updated' } });
    fireEvent.keyDown(input, { key: 'Enter', ctrlKey: true });
    expect(onChange).toHaveBeenCalledOnce();
    expect(onKeyDown).toHaveBeenCalledOnce();
  });

  it('keeps the active caret visible at the bottom when new lines grow the content', () => {
    const { container, rerender } = render(
      <AutoTextArea aria-label="Prompt" value={'line\n'.repeat(15)} readOnly maxHeight={100} />,
    );
    const input = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Prompt' });
    const viewport = container.querySelector<HTMLElement>('[data-scroll-viewport]')!;
    Object.defineProperty(viewport, 'clientHeight', { configurable: true, value: 100 });
    Object.defineProperty(viewport, 'scrollHeight', {
      configurable: true,
      get: () => Number.parseFloat(input.style.height) || 100,
    });
    Object.defineProperty(input, 'scrollHeight', { configurable: true, value: 380 });
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
    viewport.scrollTop = 180;
    rerender(
      <AutoTextArea aria-label="Prompt" value={'line\n'.repeat(16)} readOnly maxHeight={100} />,
    );
    expect(viewport.scrollTop).toBe(280);
  });

  it('restores an earlier reading position after a height measurement temporarily collapses the content', () => {
    const { container, rerender } = render(
      <AutoTextArea aria-label="Prompt" value={'line\n'.repeat(15)} readOnly maxHeight={100} />,
    );
    const input = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Prompt' });
    const viewport = container.querySelector<HTMLElement>('[data-scroll-viewport]')!;
    Object.defineProperty(viewport, 'clientHeight', { configurable: true, value: 100 });
    Object.defineProperty(viewport, 'scrollHeight', {
      configurable: true,
      get: () => Number.parseFloat(input.style.height) || 100,
    });
    Object.defineProperty(input, 'scrollHeight', { configurable: true, value: 380 });
    input.style.height = '300px'; // Existing long prompt already overflows the viewport.
    // Simulate browser scroll clamping when textarea height is briefly set to auto.
    let measuredHeight = input.style.height;
    Object.defineProperty(input.style, 'height', {
      configurable: true,
      get: () => measuredHeight,
      set: (height: string) => {
        measuredHeight = height;
        if (height === 'auto') viewport.scrollTop = 0;
      },
    });
    input.focus();
    input.setSelectionRange(12, 12); // Editing an older line, not the end.
    viewport.scrollTop = 78;
    rerender(
      <AutoTextArea aria-label="Prompt" value={'line\n'.repeat(16)} readOnly maxHeight={100} />,
    );
    expect(viewport.scrollTop).toBe(78);
  });

  it('grows the textarea to fit content instead of enabling its native scrollbar', () => {
    const { rerender } = render(
      <AutoTextArea aria-label="Prompt" value="Short" readOnly maxHeight={128} />,
    );
    const input = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Prompt' });
    Object.defineProperty(input, 'scrollHeight', { configurable: true, value: 350 });
    rerender(
      <AutoTextArea aria-label="Prompt" value={'Long\n'.repeat(50)} readOnly maxHeight={128} />,
    );
    expect(input).toHaveStyle({ height: '350px' });
    expect(input).toHaveClass('overflow-hidden');
    expect(input).toHaveAttribute('rows', '1');
  });
});
