import type { Story, StoryDefault } from '@ladle/react';
import {
  JobProgressTrack,
  JobStatusAction,
  JobStatusBadge,
  JobStatusCard,
  JobStatusIndicator,
  JobStatusList,
  JobStatusRow,
} from '../src';

export default { title: 'Feedback / Job Status' } satisfies StoryDefault;

export const BackgroundJobs: Story = () => (
  <div className="w-96 max-w-full">
    <JobStatusList>
      <JobStatusRow interactive>
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <JobStatusIndicator status="running" />
            <span className="truncate text-xs">Tracking analysis</span>
            <JobStatusBadge status="running" />
          </div>
          <JobStatusAction>Pause</JobStatusAction>
        </div>
        <div className="mt-1 flex justify-between gap-2 text-[10px] text-gray-400">
          <span>Solving feature tracks</span>
          <span>64%</span>
        </div>
        <JobProgressTrack className="mt-2" label="Tracking progress" progress={64} />
      </JobStatusRow>
      <JobStatusRow interactive>
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <JobStatusIndicator status="error" />
            <span className="truncate text-xs">ONNX inference</span>
            <JobStatusBadge status="error" />
          </div>
          <JobStatusAction>Retry</JobStatusAction>
        </div>
        <div className="mt-1 text-[10px] text-gray-400">Model execution failed</div>
      </JobStatusRow>
    </JobStatusList>
  </div>
);

export const StandaloneProcessing: Story = () => (
  <div className="flex w-96 max-w-full flex-col gap-3">
    <JobStatusCard
      title="Pre-analyzing frames"
      detail="Smart Mask · Background processing"
      progress={60}
      meta="24/40"
      progressLabel="Roto progress"
      className="p-2"
    />
    <JobStatusCard
      title="Solving cameras"
      detail="Camera reconstruction"
      progress={42}
      progressLabel="Camera reconstruction progress"
      actions={<JobStatusAction>Cancel</JobStatusAction>}
    />
    <JobStatusCard
      title="Downloading model"
      detail="model.onnx · File 1/2"
      progress={68}
      progressLabel="Model download progress"
      actions={<JobStatusAction>Cancel</JobStatusAction>}
    >
      <div className="mt-2 text-[10px] text-gray-400">816 MB / 1.2 GB</div>
    </JobStatusCard>
    <JobStatusCard
      title="Preparing files"
      detail="Waiting for the next batch"
      indeterminate
      progressLabel="Preparation progress"
      status="queued"
    />
  </div>
);
