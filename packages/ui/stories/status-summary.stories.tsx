import type { Story, StoryDefault } from '@ladle/react';
import { BadgeButton, Button, StatusSummaryGroup, StatusSurface } from '../src';

export default {
  title: 'Feedback / Status Summary',
} satisfies StoryDefault;

export const ComputerStatus: Story = () => (
  <div className="flex w-96 max-w-full flex-col gap-2.5 text-gray-200">
    <div className="flex items-center justify-between gap-2">
      <p className="text-xs font-semibold">Desktop app available</p>
      <BadgeButton tone="info">Install</BadgeButton>
    </div>
    <p className="text-[11px] text-gray-500">Browser · Updates not checked</p>
    <StatusSummaryGroup
      sections={[
        {
          title: 'Connection',
          rows: [
            { label: 'Network', value: 'Online', tone: 'success' },
            { label: 'Offline', value: 'Preparing', tone: 'warning' },
          ],
        },
        {
          title: 'Storage',
          rows: [
            { label: 'Stored', value: 'Pending', tone: 'warning' },
            { label: 'Shell', value: 'Pending', tone: 'warning' },
          ],
        },
      ]}
    />
    <StatusSurface className="flex items-center justify-between gap-2 p-2.5">
      <div className="min-w-0">
        <p className="text-[11px] font-medium">Engine connection</p>
        <p className="text-[10px] text-gray-500">Optional local or remote processing</p>
      </div>
      <Button variant="raised" size="sm">
        Connect
      </Button>
    </StatusSurface>
  </div>
);

export const NativeDesktopStatus: Story = () => (
  <div className="flex w-72 max-w-full flex-col gap-2.5 text-gray-200">
    <p className="text-xs font-semibold">Native Desktop</p>
    <StatusSummaryGroup
      sections={[
        { title: 'App', rows: [{ label: 'Mode', value: 'Installed', tone: 'success' }] },
        { title: 'Runtime', rows: [{ label: 'Shell', value: 'Desktop' }] },
      ]}
    />
    <Button variant="raised" size="sm">
      Open Engine project
    </Button>
  </div>
);

export const AppHeaderActions: Story = () => (
  <div className="flex w-96 max-w-full flex-col gap-3 text-gray-200">
    <div className="flex items-center gap-2">
      <span className="text-xs font-semibold">Desktop app available</span>
      <BadgeButton tone="info">Install</BadgeButton>
    </div>
    <div className="flex items-center gap-2">
      <span className="text-xs font-semibold">Update ready</span>
      <BadgeButton tone="warning" surface="solid">
        Restart
      </BadgeButton>
    </div>
  </div>
);
