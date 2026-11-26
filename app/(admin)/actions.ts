'use server';

import { revalidatePath } from 'next/cache';
import { db, must } from '@/lib/db';
import { triggerPublish } from '@/lib/publish';
import { errResult, okResult, type Result } from '@/lib/result';
import { requireAdmin } from '@/lib/session';

export async function publish(_prev: Result): Promise<Result> {
  await requireAdmin();
  try {
    const r = await triggerPublish();
    revalidatePath('/', 'layout');
    return r.ok ? okResult(r.message) : errResult(r.message);
  } catch (e) {
    return errResult(e);
  }
}

const SORTABLE = {
  opening_hours: null,
  stats: null,
  promises: null,
  service_categories: null,
  service_groups: 'category_id',
  services: 'category_id',
  gallery_photos: null,
} as const;
export type SortableTable = keyof typeof SORTABLE;

/** posune položku nahoru/dolů (u služeb a podskupin v rámci kategorie) */
export async function move(table: SortableTable, id: string, dir: -1 | 1) {
  await requireAdmin();
  if (!(table in SORTABLE)) throw new Error('Neplatná tabulka.');
  const scope = SORTABLE[table];

  const item = must(await db().from(table).select('*').eq('id', id).single()) as Record<string, unknown>;
  let q = db().from(table).select('id, sort_order').order('sort_order').order('id');
  if (scope) q = q.eq(scope, item[scope] as string);
  const rows = must(await q) as { id: string; sort_order: number }[];

  const i = rows.findIndex((r) => r.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= rows.length) return;
  [rows[i], rows[j]] = [rows[j], rows[i]];
  // přečíslovat 1..n (opraví i případné duplicity)
  for (const [k, r] of rows.entries()) {
    if (r.sort_order !== k + 1) must(await db().from(table).update({ sort_order: k + 1 }).eq('id', r.id).select('id'));
  }
  revalidatePath('/', 'layout');
}
