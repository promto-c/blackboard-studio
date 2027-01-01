import type { Story, StoryDefault } from '@ladle/react';
import { ActionNotice, Button, Switch } from '../src';

export default {
  title: 'Feedback / Security and recovery',
} satisfies StoryDefault;

export const SecurityToggle: Story = () => (
  <div className="w-96 max-w-full">
    <ActionNotice
      tone="warning"
      title="Plain HTTP on a private network"
      description="Traffic and credentials are not encrypted. Prefer HTTPS even on a trusted LAN."
      trailing={<Switch aria-label="Allow insecure HTTP on this private network" />}
    />
  </div>
);

export const ConfirmAndDestructive: Story = () => (
  <div className="flex w-96 max-w-full flex-col gap-3">
    <ActionNotice
      tone="warning"
      title="Replace remote snapshot?"
      description="The newer remote snapshot will be replaced by your local working copy."
      actions={
        <>
          <Button variant="raised">Cancel</Button>
          <Button variant="raised" className="bg-amber-400/[0.16] text-amber-100">
            Confirm force push
          </Button>
        </>
      }
    />
    <ActionNotice
      tone="error"
      title="Permanently delete source file?"
      description="This action cannot be undone. Reference checks must succeed before deletion."
      actions={
        <>
          <Button variant="raised">Cancel</Button>
          <Button variant="raised" className="bg-red-400/[0.16] text-red-100" disabled>
            Delete permanently
          </Button>
        </>
      }
    />
  </div>
);

export const Recovery: Story = () => (
  <div className="flex w-96 max-w-full flex-col gap-3">
    <ActionNotice
      tone="neutral"
      title="Browser recovery draft"
      description="The saved draft belongs to an older committed composition."
      actions={
        <>
          <Button variant="raised">Keep reviewing</Button>
          <Button variant="raised">Review recovery</Button>
        </>
      }
    >
      <div className="mt-3 divide-y divide-white/[0.07] border-t border-white/[0.07] text-xs">
        <div className="flex justify-between py-2">
          <span>Committed</span>
          <span>Revision A</span>
        </div>
        <div className="flex justify-between py-2">
          <span>Recovered</span>
          <span>Revision B</span>
        </div>
      </div>
    </ActionNotice>
    <ActionNotice
      tone="warning"
      title="Surface Mesh recovery required"
      description="Two compositions require attention before affected operations can continue."
      actions={<Button variant="raised">Retry verification</Button>}
    >
      <div className="mt-3 divide-y divide-white/[0.07] border-t border-white/[0.07] text-xs">
        <div className="flex items-center justify-between gap-2 py-2">
          <span>Document A — Missing mesh</span>
          <Button variant="raised" size="sm">
            Restore file
          </Button>
        </div>
        <div className="flex items-center justify-between gap-2 py-2">
          <span>Document B — Corrupt mesh</span>
          <Button variant="raised" size="sm">
            Restore file
          </Button>
        </div>
      </div>
    </ActionNotice>
  </div>
);
