'use client';

import { startTransition, useActionState, useEffect, useState } from 'react';
import type { Result } from '@/lib/result';

const MAX_SIDE = 2400; // stačí na 1600px variantu webu
const MAX_BYTES = 3.5 * 1024 * 1024; // Vercel pustí na serverovou funkci max. ~4,5 MB

/** Zmenší velkou fotku v prohlížeči před odesláním (fotky z mobilu mívají 3–8 MB). */
async function shrinkImage(file: File): Promise<File> {
  if (!file.type.startsWith('image/')) return file;
  try {
    const bmp = await createImageBitmap(file); // respektuje EXIF orientaci
    const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size <= MAX_BYTES) return file;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.9));
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch {
    return file; // prohlížeč formát neumí (např. HEIC v Chrome) – pošleme originál
  }
}

type Action = (prev: Result, form: FormData) => Promise<Result>;

/** Formulář napojený na server action; ukáže výsledek (uloženo / chyba). */
export default function ActionForm({
  action,
  children,
  className,
  submitLabel = 'Uložit',
  submitClass = 'btn btn-primary',
  footer,
  resetOnSuccess = false,
}: {
  action: Action;
  children: React.ReactNode;
  className?: string;
  submitLabel?: string | null;
  submitClass?: string;
  footer?: React.ReactNode;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const [visible, setVisible] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [shrinking, setShrinking] = useState(false);
  const busy = pending || shrinking;

  useEffect(() => {
    if (!state) return;
    setVisible(true);
    if (state.ok && resetOnSuccess) setFormKey((k) => k + 1);
    if (state.ok) {
      const t = setTimeout(() => setVisible(false), 3500);
      return () => clearTimeout(t);
    }
  }, [state, resetOnSuccess]);

  return (
    <form
      key={formKey}
      className={className}
      // akci voláme ručně: React by jinak po odeslání formulář resetoval a při chybě
      // by uživatel přišel o rozepsané hodnoty
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const files = [...data.entries()].filter((x): x is [string, File] => x[1] instanceof File && x[1].size > 0);
        if (!files.length) return startTransition(() => formAction(data));
        setShrinking(true);
        Promise.all(files.map(async ([k, f]) => data.set(k, await shrinkImage(f))))
          .then(() => startTransition(() => formAction(data)))
          .finally(() => setShrinking(false));
      }}
    >
      {children}
      {(submitLabel || footer || (visible && state)) && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {submitLabel && (
            <button className={submitClass} disabled={busy}>
              {shrinking ? 'Připravuji fotku…' : pending ? 'Ukládám…' : submitLabel}
            </button>
          )}
          {footer}
          {visible && state && (
            <span role="status" className={state.ok ? 'font-bold text-ok' : 'font-bold text-red'}>
              {state.ok ? '✓ ' : ''}{state.message}
            </span>
          )}
        </div>
      )}
    </form>
  );
}
