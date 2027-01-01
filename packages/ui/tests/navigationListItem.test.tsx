import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { NavigationListItem } from '../src';
describe('NavigationListItem', () => {
  it('uses shared navigation surface; actions and open keep separate native targets', () => {
    const onOpen = vi.fn(),
      onMore = vi.fn();
    render(
      <NavigationListItem
        title="A score"
        openLabel="Open A score"
        leading={<span>♫</span>}
        secondary="3 tracks"
        actions={<button onClick={onMore}>More</button>}
        onOpen={onOpen}
      />,
    );
    const open = screen.getByRole('button', { name: 'Open A score' });
    const more = screen.getByRole('button', { name: 'More' });
    expect(open.tagName).toBe('BUTTON');
    expect(open.contains(more)).toBe(false);
    expect(open.closest('[data-navigation-list-item]')).toHaveClass('bb-soft-surface-elevation');
    expect(screen.getByText('3 tracks')).toBeInTheDocument();
    fireEvent.click(more);
    expect(onMore).toHaveBeenCalledOnce();
    expect(onOpen).not.toHaveBeenCalled();
    fireEvent.click(open);
    expect(onOpen).toHaveBeenCalledOnce();
  });
});
