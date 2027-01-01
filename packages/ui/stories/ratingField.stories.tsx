import { useState } from 'react';
import type { Story, StoryDefault } from '@ladle/react';
import { RatingField, type RatingValue } from '../src';

export default {
  title: 'Foundation / Rating Field',
} satisfies StoryDefault;

export const PersonalRating: Story = () => {
  const [rating, setRating] = useState<RatingValue>(null);
  const [batchRating, setBatchRating] = useState<RatingValue>(null);
  const [mixed, setMixed] = useState(true);

  return (
    <div className="flex max-w-sm flex-col gap-5 rounded-xl bg-gray-900 p-4 text-gray-100">
      <div>
        <p className="mb-1 text-[10px] uppercase tracking-wide text-gray-500">Personal rating</p>
        <RatingField label="Personal rating" value={rating} onValueChange={setRating} />
      </div>
      <div>
        <p className="mb-1 text-[10px] uppercase tracking-wide text-gray-500">Batch rating</p>
        <RatingField
          label="Batch rating"
          value={batchRating}
          mixed={mixed}
          onValueChange={(next) => {
            setBatchRating(next);
            setMixed(false);
          }}
        />
      </div>
      <RatingField label="Disabled rating" value={3} disabled />
    </div>
  );
};
