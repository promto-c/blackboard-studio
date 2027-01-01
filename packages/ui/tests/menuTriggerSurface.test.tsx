import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Menu, MenuTrigger } from '../src/Menu';
describe('MenuTrigger surfaces', () => {
  it('uses the standard ghost button style when no render or custom class is supplied', () => {
    render(
      <Menu>
        <MenuTrigger>Menu</MenuTrigger>
      </Menu>,
    );
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveClass(
      'bb-native-button-reset',
      'bb-action-surface',
      'bb-button-ghost',
    );
  });
  it('preserves custom classes and custom render surfaces', () => {
    render(
      <>
        <Menu>
          <MenuTrigger className="custom-trigger">Custom</MenuTrigger>
        </Menu>
        <Menu>
          <MenuTrigger render={<button className="custom-render">Rendered</button>} />
        </Menu>
      </>,
    );
    expect(screen.getByRole('button', { name: 'Custom' })).toHaveClass(
      'bb-native-button-reset',
      'custom-trigger',
    );
    expect(screen.getByRole('button', { name: 'Custom' })).not.toHaveClass('bb-action-surface');
    expect(screen.getByRole('button', { name: 'Rendered' })).toHaveClass('custom-render');
    expect(screen.getByRole('button', { name: 'Rendered' })).not.toHaveClass(
      'bb-native-button-reset',
    );
  });
});
