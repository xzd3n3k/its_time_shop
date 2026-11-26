'use client';

import { useOptimistic, useTransition } from 'react';
import { toggleVisibility } from './actions';

export default function VisibilityToggle({
  id,
  field,
  value,
  label,
}: {
  id: string;
  field: 'show_in_pricing' | 'show_in_order';
  value: boolean;
  label: string;
}) {
  const [optimistic, setOptimistic] = useOptimistic(value);
  const [pending, start] = useTransition();
  return (
    <label className="check">
      <input
        type="checkbox"
        checked={optimistic}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.checked;
          start(async () => {
            setOptimistic(next);
            await toggleVisibility(id, field, next);
          });
        }}
      />
      {label}
    </label>
  );
}
