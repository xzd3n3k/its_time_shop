'use client';

import { useTransition } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { move, type SortableTable } from '@/app/(admin)/actions';

export default function SortButtons({ table, id, first, last }: { table: SortableTable; id: string; first: boolean; last: boolean }) {
  const [pending, start] = useTransition();
  return (
    <span className="inline-flex gap-1">
      <button type="button" className="icon-btn" aria-label="Posunout nahoru" disabled={first || pending} onClick={() => start(() => move(table, id, -1))}>
        <ChevronUp size={16} />
      </button>
      <button type="button" className="icon-btn" aria-label="Posunout dolů" disabled={last || pending} onClick={() => start(() => move(table, id, 1))}>
        <ChevronDown size={16} />
      </button>
    </span>
  );
}
