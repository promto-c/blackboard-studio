import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Field, TextInput } from '../src';

describe('Field', () => {
  it('automatically associates its label and description with a native input contract', () => {
    const fieldRef = createRef<HTMLDivElement>();
    const inputRef = createRef<HTMLInputElement>();
    const onAction = vi.fn();

    render(
      <Field
        ref={fieldRef}
        data-analytics-id="project-field"
        label="Project name"
        description="Shown in the project browser"
        actions={
          <button type="button" onClick={onAction}>
            Reset
          </button>
        }
      >
        <TextInput ref={inputRef} defaultValue="Blackboard" name="projectName" />
      </Field>,
    );

    const input = screen.getByRole('textbox', { name: 'Project name' });
    expect(fieldRef.current).toHaveAttribute('data-analytics-id', 'project-field');
    expect(inputRef.current).toBe(input);
    expect(input).toHaveAccessibleDescription('Shown in the project browser');
    expect(input).toHaveAttribute('name', 'projectName');

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(onAction).toHaveBeenCalledOnce();
  });

  it('propagates field name, disabled, invalid, and form behavior to its input', () => {
    render(
      <form data-testid="project-form">
        <Field data-testid="disabled-field" disabled label="Project code" name="code">
          <TextInput defaultValue="BB-01" required />
        </Field>
        <Field invalid label="Invalid project code">
          <TextInput defaultValue="invalid" />
        </Field>
      </form>,
    );

    const field = screen.getByTestId('disabled-field');
    const input = screen.getByRole('textbox', { name: 'Project code' });
    expect(field).toHaveAttribute('data-disabled');
    expect(input).toBeDisabled();
    expect(input).toHaveAttribute('name', 'code');
    expect(screen.getByRole('textbox', { name: 'Invalid project code' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    const form = screen.getByTestId('project-form') as HTMLFormElement;
    expect(Object.fromEntries(new FormData(form))).toEqual({});
  });
});
