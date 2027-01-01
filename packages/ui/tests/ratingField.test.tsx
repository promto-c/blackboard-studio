import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { RatingField } from '../src';

describe('RatingField', () => {
  it('supports controlled selection, cumulative visual fill, and clearing', () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <RatingField label="Personal rating" value={null} onValueChange={onValueChange} />,
    );
    const threeStars = screen.getByRole('radio', { name: '3 stars' });
    expect(screen.getByText('Unrated')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Clear' })).toBeDisabled();

    fireEvent.click(threeStars);
    expect(onValueChange).toHaveBeenCalledWith(3);
    expect(threeStars).toHaveAttribute('aria-checked', 'false');

    rerender(<RatingField label="Personal rating" value={3} onValueChange={onValueChange} />);
    expect(threeStars).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: '1 star' }).querySelector('svg')).toHaveClass(
      'fill-current',
    );
    expect(screen.getByRole('radio', { name: '4 stars' }).querySelector('svg')).not.toHaveClass(
      'fill-current',
    );
    expect(screen.getByText('3 / 5')).toBeInTheDocument();

    fireEvent.click(threeStars);
    expect(onValueChange).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it('supports uncontrolled values, keyboard rating shortcuts, and arrow navigation', () => {
    const ref = createRef<HTMLDivElement>();
    render(<RatingField ref={ref} label="Review rating" defaultValue={2} />);
    const twoStars = screen.getByRole('radio', { name: '2 stars' });
    twoStars.focus();
    expect(twoStars).toHaveFocus();
    fireEvent.keyDown(twoStars, { key: 'ArrowRight' });
    expect(screen.getByRole('radio', { name: '3 stars' })).toHaveFocus();
    expect(screen.getByRole('radio', { name: '3 stars' })).toHaveAttribute('aria-checked', 'true');

    fireEvent.keyDown(document.activeElement!, { key: '5' });
    expect(screen.getByRole('radio', { name: '5 stars' })).toHaveAttribute('aria-checked', 'true');
    fireEvent.keyDown(document.activeElement!, { key: 'Home' });
    expect(screen.getByRole('radio', { name: '1 star' })).toHaveAttribute('aria-checked', 'true');
    fireEvent.keyDown(document.activeElement!, { key: '0' });
    expect(screen.getByText('Unrated')).toBeInTheDocument();
    expect(ref.current).toContainElement(twoStars);
  });

  it('preserves mixed state until a rating is chosen and can clear multiple ratings', () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <RatingField label="Batch rating" value={null} mixed onValueChange={onValueChange} />,
    );
    expect(screen.getByText('Mixed')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Clear' })).toBeEnabled();
    expect(
      screen.getAllByRole('radio').every((radio) => radio.getAttribute('aria-checked') === 'false'),
    ).toBe(true);
    fireEvent.click(screen.getByRole('radio', { name: '4 stars' }));
    expect(onValueChange).toHaveBeenCalledWith(4);

    rerender(<RatingField label="Batch rating" value={null} mixed onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it('disables interactions and composes the caller key handler', () => {
    const onValueChange = vi.fn();
    const onKeyDown = vi.fn((event: React.KeyboardEvent<HTMLDivElement>) => event.preventDefault());
    const { rerender } = render(
      <RatingField label="Locked" value={2} disabled onValueChange={onValueChange} />,
    );
    expect(screen.getByRole('radiogroup', { name: 'Locked' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    fireEvent.click(screen.getByRole('radio', { name: '5 stars' }));
    fireEvent.keyDown(screen.getByRole('radio', { name: '2 stars' }), { key: '5' });
    expect(onValueChange).not.toHaveBeenCalled();

    rerender(
      <RatingField label="Locked" value={2} onKeyDown={onKeyDown} onValueChange={onValueChange} />,
    );
    fireEvent.keyDown(screen.getByRole('radio', { name: '2 stars' }), { key: '5' });
    expect(onKeyDown).toHaveBeenCalled();
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
