'use client';

import { useState } from 'react';
import { photoUrl } from '@/lib/format';
import type { GalleryPhoto } from '@/lib/types';

export default function PhotoSelect({ name, label, photos, value }: { name: string; label: string; photos: GalleryPhoto[]; value: string }) {
  const [v, setV] = useState(value);
  const photo = photos.find((p) => p.id === v);
  return (
    <label className="block">
      <span className="label">{label}</span>
      <div className="mb-2 aspect-square overflow-hidden rounded-md border border-line bg-sand">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl(photo.src, photo.widths[0])} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="grid h-full place-items-center text-sm text-muted">bez fotky</span>
        )}
      </div>
      <select name={name} className="input" value={v} onChange={(e) => setV(e.target.value)}>
        <option value="">— žádná —</option>
        {photos.map((p) => (
          <option key={p.id} value={p.id}>{p.title}</option>
        ))}
      </select>
    </label>
  );
}
