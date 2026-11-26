'use server';

import { revalidatePath } from 'next/cache';
import { categoryToRow, db, groupToRow, must } from '@/lib/db';
import { errResult, okResult, type Result } from '@/lib/result';
import { requireAdmin } from '@/lib/session';
import { uniqueSlug } from '@/lib/slug';
import type { CategoryLayout } from '@/lib/types';

const str = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
const LAYOUTS: CategoryLayout[] = ['packages', 'feature', 'addons', 'groups', 'voucher'];

export async function saveCategory(_prev: Result, f: FormData): Promise<Result> {
  await requireAdmin();
  try {
    const name = str(f, 'name');
    if (!name) return errResult('Vyplňte název.');
    const layout = str(f, 'layout') as CategoryLayout;
    if (!LAYOUTS.includes(layout)) return errResult('Neplatné rozvržení.');

    const all = must(await db().from('service_categories').select('id, sort_order, order_sort_order')) as {
      id: string;
      sort_order: number;
      order_sort_order: number;
    }[];
    let id = str(f, 'id');
    const isNew = !id;
    if (isNew) id = uniqueSlug(name, all.map((c) => c.id));
    const current = all.find((c) => c.id === id);
    const orderSort = Number(str(f, 'orderSortOrder'));

    must(
      await db()
        .from('service_categories')
        .upsert(
          categoryToRow({
            id,
            name,
            navLabel: str(f, 'navLabel') || name,
            orderTitle: str(f, 'orderTitle') || name,
            layout,
            teaser: str(f, 'teaser') ? { text: str(f, 'teaser') } : null,
            sortOrder: current?.sort_order ?? all.length + 1,
            orderSortOrder: Number.isFinite(orderSort) && orderSort > 0 ? orderSort : (current?.order_sort_order ?? all.length + 1),
          }),
        )
        .select('id'),
    );
    revalidatePath('/', 'layout');
    return okResult(isNew ? 'Kategorie přidána.' : 'Uloženo.');
  } catch (e) {
    return errResult(e);
  }
}

export async function deleteCategory(id: string) {
  await requireAdmin();
  const services = must(await db().from('services').select('id').eq('category_id', id)) as unknown[];
  if (services.length) throw new Error(`Kategorie obsahuje ${services.length} služeb – nejdřív je přesuňte nebo smažte.`);
  must(await db().from('service_categories').delete().eq('id', id).select('id'));
  revalidatePath('/', 'layout');
}

export async function saveGroup(_prev: Result, f: FormData): Promise<Result> {
  await requireAdmin();
  try {
    const title = str(f, 'title');
    if (!title) return errResult('Vyplňte název podskupiny.');
    const categoryId = str(f, 'categoryId');
    const all = must(await db().from('service_groups').select('id, category_id, sort_order')) as {
      id: string;
      category_id: string;
      sort_order: number;
    }[];
    let id = str(f, 'id');
    const isNew = !id;
    if (isNew) id = uniqueSlug(title, all.map((g) => g.id));
    const current = all.find((g) => g.id === id);

    must(
      await db()
        .from('service_groups')
        .upsert(
          groupToRow({
            id,
            categoryId,
            title,
            description: str(f, 'description'),
            originBadge: str(f, 'originBadge') || null,
            sortOrder: current?.sort_order ?? all.filter((g) => g.category_id === categoryId).length + 1,
          }),
        )
        .select('id'),
    );
    revalidatePath('/', 'layout');
    return okResult(isNew ? 'Podskupina přidána.' : 'Uloženo.');
  } catch (e) {
    return errResult(e);
  }
}

export async function deleteGroup(id: string) {
  await requireAdmin();
  // služby v podskupině zůstanou v kategorii bez podskupiny (on delete set null)
  must(await db().from('service_groups').delete().eq('id', id).select('id'));
  revalidatePath('/', 'layout');
}
