import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DiagnosticAction,
  DiagnosticCommand,
  DiagnosticGroup,
  DiagnosticPanel,
  DiagnosticRow,
} from '../src';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Diagnostic surfaces', () => {
  it('uses the shared borderless notice tone and right-aligned action', () => {
    const retry = vi.fn();
    render(
      <DiagnosticPanel
        tone="error"
        title="Failed to load metadata"
        description="Model inputs unavailable."
        recommendation="Retry loading."
        actions={<DiagnosticAction onClick={retry}>Retry</DiagnosticAction>}
      />,
    );

    const panel = screen.getByText('Failed to load metadata').closest('.bb-feedback');
    expect(panel).toHaveClass('border-0', 'bb-feedback');
    expect(panel).toHaveAttribute('data-tone', 'error');
    expect(panel).toHaveAttribute('data-surface', 'auto');
    expect(screen.getByText('Model inputs unavailable.')).toBeInTheDocument();
    expect(screen.getByText('Try: Retry loading.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it('groups issues in one neutral surface with transparent, separated rows', () => {
    const inspect = vi.fn();
    render(
      <DiagnosticGroup title="Solve Guidance" count={2}>
        <DiagnosticRow
          tone="error"
          title="Weak feature coverage"
          description="Not enough matches."
          recommendation="Inspect features."
          actions={<DiagnosticAction onClick={inspect}>Inspect Matches</DiagnosticAction>}
        />
        <DiagnosticRow tone="warning" title="Low parallax" description="Add more translation." />
      </DiagnosticGroup>,
    );

    const group = screen.getByText('Solve Guidance').closest('.bb-feedback');
    expect(group).toHaveClass('border-0', 'bb-feedback-subdued');
    expect(group).toHaveAttribute('data-surface', 'auto');
    expect(screen.getByText('2 issues')).toBeInTheDocument();
    expect(screen.getByText('Weak feature coverage')).toHaveClass('text-[#e0aeb9]');
    expect(screen.getByText('Low parallax')).toHaveClass('text-[#dec9a2]');
    expect(screen.getByText('Weak feature coverage').parentElement).not.toHaveClass('bb-feedback');
    fireEvent.click(screen.getByRole('button', { name: 'Inspect Matches' }));
    expect(inspect).toHaveBeenCalledOnce();
  });

  it('defaults both diagnostics to Panel style while supporting explicit overrides', () => {
    const { rerender } = render(<DiagnosticPanel title="Advisory" tone="warning" />);
    expect(screen.getByText('Advisory').closest('.bb-feedback')).toHaveAttribute(
      'data-surface',
      'auto',
    );
    rerender(
      <DiagnosticGroup title="Guide">
        <DiagnosticRow title="Advice" />
      </DiagnosticGroup>,
    );
    expect(screen.getByText('Guide').closest('.bb-feedback')).toHaveAttribute(
      'data-surface',
      'auto',
    );
    rerender(<DiagnosticPanel title="Solid override" surface="solid" />);
    expect(screen.getByText('Solid override').closest('.bb-feedback')).toHaveAttribute(
      'data-surface',
      'solid',
    );
  });

  it('shows one issue with singular wording', () => {
    render(
      <DiagnosticGroup title="Review" count={1}>
        <DiagnosticRow title="One issue" />
      </DiagnosticGroup>,
    );
    expect(screen.getByText('1 issue')).toBeInTheDocument();
  });
});

describe('DiagnosticCommand', () => {
  it('uses a transparent icon-only Copy action and preserves the command text', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    render(<DiagnosticCommand value="chrome://gpu" />);

    expect(screen.getByText('chrome://gpu')).toBeInTheDocument();
    const copyButton = screen.getByRole('button', { name: 'Copy command' });
    expect(copyButton).toHaveClass(
      'border-0',
      'bg-transparent',
      'hover:bg-transparent',
      'opacity-0',
      'group-hover/command:opacity-100',
      'group-focus-within/command:opacity-100',
      '[@media(hover:none)]:opacity-100',
    );
    fireEvent.click(copyButton);
    await waitFor(() => expect(writeText).toHaveBeenCalledWith('chrome://gpu'));
    expect(await screen.findByRole('button', { name: 'Copied command' })).toBeInTheDocument();
  });

  it('reports clipboard errors without pretending to copy', async () => {
    vi.stubGlobal('navigator', {
      clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) },
    });
    render(<DiagnosticCommand value="command" />);
    fireEvent.click(screen.getByRole('button', { name: 'Copy command' }));
    expect(
      await screen.findByRole('button', { name: 'Could not copy command' }),
    ).toBeInTheDocument();
  });
});
