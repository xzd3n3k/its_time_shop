'use client';

import { useActionState } from 'react';
import { ExternalLink, Rocket } from 'lucide-react';
import { publish } from '@/app/(admin)/actions';

export default function PublishBar({ dirty, publishedAt, siteUrl }: { dirty: boolean; publishedAt: string; siteUrl: string }) {
  const [state, action, pending] = useActionState(publish, null);
  const showDirty = dirty && !state?.ok;

  return (
    <div className="sticky top-0 z-20 flex flex-wrap items-center justify-end gap-3 border-b border-line bg-white/95 px-4 py-2.5 pl-16 backdrop-blur md:pl-6">
      <span className="mr-auto text-sm">
        {state ? (
          <span className={state.ok ? 'font-bold text-ok' : 'font-bold text-red'} role="status">
            {state.message}
          </span>
        ) : showDirty ? (
          <span className="font-bold text-red-dark">● Máte změny, které ještě nejsou na webu.</span>
        ) : (
          <span className="text-muted">Web je aktuální · publikováno {publishedAt}</span>
        )}
      </span>
      {siteUrl && (
        <a href={siteUrl} target="_blank" rel="noopener" className="btn btn-ghost btn-sm">
          <ExternalLink size={15} aria-hidden /> Web
        </a>
      )}
      <form action={action}>
        <button className={`btn btn-sm ${showDirty ? 'btn-red' : 'btn-primary'}`} disabled={pending}>
          <Rocket size={15} aria-hidden /> {pending ? 'Publikuji…' : 'Publikovat na web'}
        </button>
      </form>
    </div>
  );
}
