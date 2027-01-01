import type { Story, StoryDefault } from '@ladle/react';
import {
  DiagnosticAction,
  DiagnosticCommand,
  DiagnosticGroup,
  DiagnosticPanel,
  DiagnosticRow,
  InlineNotice,
} from '../src';

export default {
  title: 'Feedback / Diagnostics',
} satisfies StoryDefault;

export const GroupedSolveGuidance: Story = () => (
  <div className="w-96 max-w-full">
    <DiagnosticGroup title="Solve Guidance" count={2}>
      <DiagnosticRow
        tone="error"
        title="Weak feature coverage"
        description="Some frames have insufficient feature matches for a reliable solve."
        recommendation="Add frames with better texture coverage."
        actions={<DiagnosticAction>Inspect Matches</DiagnosticAction>}
      />
      <DiagnosticRow
        tone="warning"
        title="Low parallax"
        description="Camera motion may not provide enough depth information."
        recommendation="Include frames with more camera translation."
        actions={<DiagnosticAction>Inspect Camera</DiagnosticAction>}
      />
    </DiagnosticGroup>
  </div>
);

export const SingleDiagnosticActions: Story = () => (
  <div className="flex w-96 max-w-full flex-col gap-3">
    <DiagnosticPanel
      tone="error"
      title="Failed to load metadata"
      description="Unable to read model input and output definitions."
      actions={<DiagnosticAction>Retry</DiagnosticAction>}
    />
    <DiagnosticPanel
      tone="warning"
      title="No ONNX model selected"
      description="Choose an installed, built-in, or plugin-provided ONNX graph."
      actions={<DiagnosticAction>Manage models</DiagnosticAction>}
    />
  </div>
);

export const CommandAndCompactNotice: Story = () => (
  <div className="flex w-96 max-w-full flex-col gap-3">
    <DiagnosticPanel
      tone="error"
      title="WebGPU compatibility issue"
      description="The required GPU feature is unavailable in this browser environment."
    >
      <DiagnosticCommand value="chrome://gpu" />
    </DiagnosticPanel>
    <InlineNotice tone="error" role="alert" className="text-[10px]">
      <div className="flex items-start justify-between gap-2">
        <span>Smart Mask analysis failed. The frame could not be decoded.</span>
        <button type="button" className="shrink-0 text-current hover:text-white">
          Dismiss
        </button>
      </div>
    </InlineNotice>
  </div>
);
