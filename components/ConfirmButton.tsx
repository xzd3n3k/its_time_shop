'use client';

import { useState, useTransition } from 'react';

/** Dvoukrokové potvrzení bez systémového dialogu: „Smazat“ → „Opravdu smazat?“ */
export default function ConfirmButton({
  onConfirm,
  label = 'Smazat',
  confirmLabel = 'Opravdu smazat?',
  className = 'btn btn-danger btn-sm',
}: {
  onConfirm: () => Promise<unknown>;
  label?: string;
  confirmLabel?: string;
  className?: string;
}) {
  const [armed, setArmed] = useState(false);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!armed)
    return (
      <button type="button" className={className} onClick={() => setArmed(true)}>
        {label}
      </button>
    );

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        className="btn btn-red btn-sm"
        disabled={pending}
        onClick={() =>
          start(async () => {
            try {
              setError(null);
              await onConfirm();
            } catch (e) {
              setError(e instanceof Error ? e.message : 'Smazání selhalo.');
            }
          })
        }
      >
        {pending ? 'Mažu…' : confirmLabel}
      </button>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setArmed(false)} disabled={pending}>
        Zrušit
      </button>
      {error && <span className="text-sm font-bold text-red">{error}</span>}
    </span>
  );
}
