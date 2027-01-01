import { useState } from 'react';
import type { Story, StoryDefault } from '@ladle/react';
import { Button, ConfirmDialog, TextInputDialog } from '../src';

export default {
  title: 'Feedback / Native dialog replacements',
} satisfies StoryDefault;

export const DestructiveConfirmation: Story = () => {
  const [open, setOpen] = useState(false);
  return (
    <div className="p-4">
      <Button variant="raised" onClick={() => setOpen(true)}>
        Preview deletion confirmation
      </Button>
      <ConfirmDialog
        open={open}
        title="Delete project?"
        description="The directly mounted project and its remote files will be deleted. This cannot be undone."
        tone="error"
        confirmLabel="Delete"
        onCancel={() => setOpen(false)}
        onConfirm={() => setOpen(false)}
      />
    </div>
  );
};

export const RenameDialog: Story = () => {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('Plate references');
  return (
    <div className="p-4">
      <Button variant="raised" onClick={() => setOpen(true)}>
        Preview rename
      </Button>
      <TextInputDialog
        open={open}
        title="Rename Image Set"
        initialValue={value}
        confirmLabel="Rename"
        onCancel={() => setOpen(false)}
        onSubmit={(next) => {
          setValue(next);
          setOpen(false);
        }}
      />
    </div>
  );
};
