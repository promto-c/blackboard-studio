// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { FieldValidationMessage } from '../src';

describe('FieldValidationMessage', () => {
  it('renders the shared compact icon and muted text without a container surface', () => {
    render(
      <FieldValidationMessage id="name-error">Enter a composition name.</FieldValidationMessage>,
    );

    const message = screen.getByRole('alert');
    expect(message).toHaveAttribute('id', 'name-error');
    expect(message).toHaveTextContent('Enter a composition name.');
    expect(message).toHaveClass('inline-flex', 'text-[#d6afb4]', 'gap-1.5');
    expect(message.className).not.toMatch(/bg-|border|shadow|rounded|ring-/);
    expect(message.querySelector('svg')).toHaveClass('h-3', 'w-3');
    expect(message.querySelector('svg')).toHaveAttribute('fill', 'none');
  });

  it('supports local positioning, reference IDs, and quiet validation hints', () => {
    const ref = createRef<HTMLSpanElement>();
    render(
      <FieldValidationMessage
        ref={ref}
        role="status"
        id="size-error"
        className="col-start-2 mt-1 text-xs"
      >
        Invalid dimension.
      </FieldValidationMessage>,
    );

    const message = screen.getByRole('status');
    expect(ref.current).toBe(message);
    expect(message).toHaveClass('col-start-2', 'mt-1', 'text-xs');
  });
});
