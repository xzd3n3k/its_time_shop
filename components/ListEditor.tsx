'use client';

import { useActionState, useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import type { Result } from '@/lib/result';

export interface Column {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'textarea';
  placeholder?: string;
  /** šířka sloupce v gridu (např. '1fr', '120px') */
  width?: string;
  step?: string;
}

type Row = Record<string, string> & { id: string };

let tmp = 0;
const newId = () => `new-${Date.now()}-${tmp++}`;

/**
 * Editor jednoduchého seznamu (otevírací doba, čísla, jistoty):
 * přidat / smazat / přesunout řádky a uložit vše najednou.
 */
export default function ListEditor({
  columns,
  initial,
  action,
  addLabel = 'Přidat řádek',
  minRows = 0,
}: {
  columns: Column[];
  initial: Row[];
  action: (prev: Result, form: FormData) => Promise<Result>;
  addLabel?: string;
  minRows?: number;
}) {
  const [rows, setRows] = useState<Row[]>(initial);
  const [state, formAction, pending] = useActionState(action, null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!state) return;
    setVisible(true);
    if (state.ok) {
      const t = setTimeout(() => setVisible(false), 3500);
      return () => clearTimeout(t);
    }
  }, [state]);

  const update = (i: number, key: string, value: string) =>
    setRows((r) => r.map((row, k) => (k === i ? { ...row, [key]: value } : row)));
  const swap = (i: number, j: number) =>
    setRows((r) => {
      const c = [...r];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    });
  const add = () => setRows((r) => [...r, { id: newId(), ...Object.fromEntries(columns.map((c) => [c.key, ''])) } as Row]);

  const grid = { gridTemplateColumns: `${columns.map((c) => c.width ?? '1fr').join(' ')} auto` };

  return (
    <form action={formAction} className="card p-4 md:p-5">
      <input type="hidden" name="rows" value={JSON.stringify(rows)} />

      <div className="hidden gap-3 px-1 pb-2 text-sm font-bold text-muted md:grid" style={grid}>
        {columns.map((c) => (
          <span key={c.key}>{c.label}</span>
        ))}
        <span className="w-[108px]" />
      </div>

      <ul className="flex flex-col gap-3">
        {rows.map((row, i) => (
          <li key={row.id} className="grid items-start gap-3 rounded-md border border-line bg-cream/40 p-3 md:border-0 md:bg-transparent md:p-1" style={grid}>
            {columns.map((c) => (
              <label key={c.key} className="block">
                <span className="label md:sr-only">{c.label}</span>
                {c.type === 'textarea' ? (
                  <textarea className="input" rows={2} value={row[c.key] ?? ''} placeholder={c.placeholder} onChange={(e) => update(i, c.key, e.target.value)} />
                ) : (
                  <input
                    className="input"
                    type={c.type === 'number' ? 'number' : 'text'}
                    step={c.step}
                    value={row[c.key] ?? ''}
                    placeholder={c.placeholder}
                    onChange={(e) => update(i, c.key, e.target.value)}
                  />
                )}
              </label>
            ))}
            <span className="flex gap-1 self-end pb-1.5 md:self-start md:pt-1.5">
              <button type="button" className="icon-btn" aria-label="Nahoru" disabled={i === 0} onClick={() => swap(i, i - 1)}>
                <ChevronUp size={16} />
              </button>
              <button type="button" className="icon-btn" aria-label="Dolů" disabled={i === rows.length - 1} onClick={() => swap(i, i + 1)}>
                <ChevronDown size={16} />
              </button>
              <button
                type="button"
                className="icon-btn text-red hover:border-red"
                aria-label="Odebrat řádek"
                disabled={rows.length <= minRows}
                onClick={() => setRows((r) => r.filter((_, k) => k !== i))}
              >
                <Trash2 size={16} />
              </button>
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-ghost" onClick={add}>
          <Plus size={16} aria-hidden /> {addLabel}
        </button>
        <button className="btn btn-primary" disabled={pending}>
          {pending ? 'Ukládám…' : 'Uložit změny'}
        </button>
        {visible && state && (
          <span role="status" className={state.ok ? 'font-bold text-ok' : 'font-bold text-red'}>
            {state.ok ? '✓ ' : ''}
            {state.message}
          </span>
        )}
      </div>
    </form>
  );
}
