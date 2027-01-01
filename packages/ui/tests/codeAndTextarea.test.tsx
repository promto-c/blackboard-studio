import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { CodeBlock, ResizableTextArea } from '../src';

describe('CodeBlock', () => {
  it('supports controlled editing with root and textarea native refs', () => {
    const rootRef = createRef<HTMLDivElement>();
    const textareaRef = createRef<HTMLTextAreaElement>();
    const onValueChange = vi.fn();
    const { container } = render(
      <CodeBlock
        ref={rootRef}
        textareaRef={textareaRef}
        className="code-root"
        viewportClassName="code-viewport"
        data-analytics-id="shader-source"
        editorLabel="Shader source"
        language="glsl"
        value="void main() {}"
        onValueChange={onValueChange}
      />,
    );

    const editor = screen.getByRole('textbox', { name: 'Shader source' });
    expect(rootRef.current).toHaveClass('code-root');
    expect(rootRef.current).toHaveAttribute('data-analytics-id', 'shader-source');
    expect(textareaRef.current).toBe(editor);
    expect(container.querySelector('[data-scroll-viewport]')).toHaveClass('code-viewport');
    expect(container.querySelector('.bb-code-token--keyword')).toHaveTextContent('void');

    fireEvent.change(editor, { target: { value: 'void render() {}' } });
    expect(onValueChange).toHaveBeenCalledWith('void render() {}');
  });

  it('supports uncontrolled editing and package CSS without runtime style injection', () => {
    const { container } = render(
      <CodeBlock
        defaultValue="const value = 1;"
        language="typescript"
        editorLabel="TypeScript source"
      />,
    );
    const editor = screen.getByRole('textbox', { name: 'TypeScript source' });

    fireEvent.change(editor, { target: { value: 'const value = 2;' } });
    expect(editor).toHaveValue('const value = 2;');
    expect(container.querySelector('.bb-code-token--keyword')).toHaveTextContent('const');
    expect(document.getElementById('bb-code-highlight-styles')).toBeNull();
  });

  it('defaults to a read-only display when no editing contract is supplied', () => {
    const { container } = render(<CodeBlock value="plain text" language="text" />);
    expect(container.querySelector('[data-readonly]')).not.toBeNull();
    expect(screen.queryByRole('textbox')).toBeNull();
  });
});

describe('ResizableTextArea', () => {
  it('remeasures uncontrolled content after editing and native form reset', async () => {
    const onChange = vi.fn();
    render(
      <form>
        <ResizableTextArea aria-label="Prompt" defaultValue="First" onChange={onChange} />
        <button type="reset">Reset</button>
      </form>,
    );
    const input = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Prompt' });
    Object.defineProperty(input, 'scrollHeight', {
      configurable: true,
      get: () => (input.value === 'First' ? 36 : 152),
    });
    fireEvent.change(input, { target: { value: 'More lines' } });
    expect(input).toHaveStyle({ height: '152px' });
    expect(onChange).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    await waitFor(() => expect(input).toHaveStyle({ height: '36px' }));
    expect(input).toHaveValue('First');
    expect(onChange).toHaveBeenCalledOnce();
  });

  it('preserves native textarea state, refs, and cancelable semantic changes', () => {
    const ref = createRef<HTMLTextAreaElement>();
    const onChange = vi.fn();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <ResizableTextArea
        ref={ref}
        aria-label="Prompt"
        className="prompt-input"
        data-analytics-id="prompt"
        defaultValue="Initial"
        onChange={onChange}
        onValueChange={onValueChange}
      />,
    );
    const textarea = screen.getByRole('textbox', { name: 'Prompt' });
    expect(ref.current).toBe(textarea);
    expect(textarea).toHaveClass('prompt-input');
    const shell = textarea.closest('.bb-recessed-multiline-surface');
    expect(shell).toHaveClass('rounded-[8px]', 'border-0');
    expect(shell).not.toHaveAttribute('data-disabled');
    expect(screen.getByRole('slider', { name: 'Resize text area' })).toHaveClass(
      'rounded-br-[8px]',
    );
    expect(textarea).toHaveAttribute('data-analytics-id', 'prompt');

    fireEvent.change(textarea, { target: { value: 'Updated' } });
    expect(textarea).toHaveValue('Updated');
    expect(onChange).toHaveBeenCalledOnce();
    expect(onValueChange).toHaveBeenCalledWith('Updated');

    rerender(
      <ResizableTextArea
        aria-label="Prompt"
        defaultValue="Initial"
        onChange={(event) => event.preventDefault()}
        onValueChange={onValueChange}
      />,
    );
    fireEvent.change(textarea, { target: { value: 'Canceled' } });
    expect(onValueChange).toHaveBeenCalledOnce();
  });

  it('reports keyboard resize changes and commits with bounds', () => {
    const onHeightChange = vi.fn();
    const onHeightCommit = vi.fn();
    render(
      <ResizableTextArea
        aria-label="Notes"
        defaultHeight={120}
        minHeight={96}
        maxHeight={160}
        resizeStep={12}
        onHeightChange={onHeightChange}
        onHeightCommit={onHeightCommit}
      />,
    );
    const resizeHandle = screen.getByRole('slider', { name: 'Resize text area' });
    expect(resizeHandle).toHaveAttribute('aria-orientation', 'vertical');
    expect(resizeHandle).toHaveAttribute('aria-valuenow', '120');

    fireEvent.keyDown(resizeHandle, { key: 'ArrowDown' });
    expect(onHeightChange).toHaveBeenLastCalledWith(132);
    expect(onHeightCommit).toHaveBeenLastCalledWith(132);
    fireEvent.keyDown(resizeHandle, { key: 'End' });
    expect(onHeightCommit).toHaveBeenLastCalledWith(160);
  });

  it('reports pointer preview and commit state and disables resizing with the textarea', () => {
    const onHeightChange = vi.fn();
    const onHeightCommit = vi.fn();
    const { rerender } = render(
      <ResizableTextArea
        aria-label="Message"
        defaultHeight={120}
        minHeight={96}
        maxHeight={180}
        onHeightChange={onHeightChange}
        onHeightCommit={onHeightCommit}
      />,
    );
    const resizeHandle = screen.getByRole('slider', { name: 'Resize text area' });
    let capturedPointer: number | null = null;
    resizeHandle.setPointerCapture = vi.fn((pointerId) => {
      capturedPointer = pointerId;
    });
    resizeHandle.hasPointerCapture = vi.fn((pointerId) => capturedPointer === pointerId);
    resizeHandle.releasePointerCapture = vi.fn(() => {
      capturedPointer = null;
    });

    fireEvent.pointerDown(resizeHandle, { button: 0, clientY: 100, pointerId: 4 });
    expect(resizeHandle.parentElement).toHaveAttribute('data-dragging');
    fireEvent.pointerMove(resizeHandle, { clientY: 130, pointerId: 4 });
    expect(onHeightChange).toHaveBeenLastCalledWith(150);
    fireEvent.pointerUp(resizeHandle, { clientY: 130, pointerId: 4 });
    expect(onHeightCommit).toHaveBeenLastCalledWith(150);
    expect(resizeHandle.parentElement).not.toHaveAttribute('data-dragging');

    rerender(<ResizableTextArea aria-label="Message" disabled />);
    expect(screen.getByRole('textbox', { name: 'Message' })).toBeDisabled();
    expect(resizeHandle).toHaveAttribute('aria-disabled', 'true');
    expect(resizeHandle).toHaveAttribute('tabindex', '-1');
  });
});
