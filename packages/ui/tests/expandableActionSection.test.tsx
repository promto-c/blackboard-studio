import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { BadgeButton, ExpandableActionSection } from '../src';

describe('ExpandableActionSection', () => {
  it('discloses settings independently of the primary action and preserves their state', () => {
    const run = vi.fn();
    function Fixture() {
      const [expanded, setExpanded] = useState(false);
      const [value, setValue] = useState('all');
      return (
        <ExpandableActionSection
          title="Processing"
          actionGroupLabel="Processing actions"
          disclosureLabel="processing scope"
          expanded={expanded}
          onExpandedChange={setExpanded}
          action={<BadgeButton onClick={run}>Run</BadgeButton>}
        >
          <input
            aria-label="Scope"
            value={value}
            onChange={(e) => setValue(e.currentTarget.value)}
          />
          <BadgeButton onClick={run}>Run</BadgeButton>
        </ExpandableActionSection>
      );
    }
    render(<Fixture />);
    expect(screen.getByRole('group', { name: 'Processing actions' })).toHaveAttribute(
      'data-layout',
      'split',
    );
    const expand = screen.getByRole('button', { name: 'Expand processing scope' });
    fireEvent.click(expand);
    expect(screen.getByRole('group', { name: 'Processing actions' })).toHaveAttribute(
      'data-layout',
      'compact',
    );
    expect(run).not.toHaveBeenCalled();
    fireEvent.change(screen.getByRole('textbox', { name: 'Scope' }), {
      target: { value: 'custom' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(run).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Collapse processing scope' }));
    expect(screen.queryByRole('textbox', { name: 'Scope' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Expand processing scope' }));
    expect(screen.getByRole('textbox', { name: 'Scope' })).toHaveValue('custom');
  });
});
