import 'server-only';
import { revalidatePath } from 'next/cache';
import { db, must } from './db';
import { errResult, okResult, type Result } from './result';
import { requireAdmin } from './session';
import { uniqueSlug } from './slug';

type Row = Record<string, string> & { id: string };

/**
 * Uloží celý seznam najednou: smaže odebrané řádky, upsertne ostatní a přečísluje pořadí.
 * `toRecord` převede řádek z formuláře na sloupce tabulky (a zvaliduje ho – vyhodí chybu).
 */
export async function saveList(
  table: 'opening_hours' | 'stats' | 'promises',
  form: FormData,
  slugFrom: string,
  toRecord: (row: Row, index: number) => Record<string, unknown>,
): Promise<Result> {
  await requireAdmin();
  try {
    const rows = JSON.parse(String(form.get('rows') ?? '[]')) as Row[];
    const existing = (must(await db().from(table).select('id')) as { id: string }[]).map((r) => r.id);

    const taken = new Set(rows.filter((r) => !r.id.startsWith('new-')).map((r) => r.id));
    const records = rows.map((row, i) => {
      let id = row.id;
      if (id.startsWith('new-')) {
        id = uniqueSlug(row[slugFrom] || table, taken);
        taken.add(id);
      }
      return { id, ...toRecord(row, i), sort_order: i + 1 };
    });

    const keep = new Set(records.map((r) => r.id));
    const remove = existing.filter((id) => !keep.has(id));
    if (remove.length) must(await db().from(table).delete().in('id', remove).select('id'));
    if (records.length) must(await db().from(table).upsert(records).select('id'));

    revalidatePath('/', 'layout');
    return okResult();
  } catch (e) {
    return errResult(e);
  }
}

export function required(value: string | undefined, label: string): string {
  const v = (value ?? '').trim();
  if (!v) throw new Error(`Vyplňte „${label}“ u všech řádků.`);
  return v;
}
