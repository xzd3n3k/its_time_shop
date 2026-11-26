'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db, getServices, must, serviceToRow } from '@/lib/db';
import { errResult, type Result } from '@/lib/result';
import { requireAdmin } from '@/lib/session';
import { uniqueSlug } from '@/lib/slug';
import type { Service } from '@/lib/types';

const clean = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const orNull = (v: unknown) => clean(v) || null;
const int = (v: unknown) => {
  const n = Number(String(v ?? '').replace(/\s/g, ''));
  return Number.isFinite(n) ? Math.round(n) : NaN;
};

/** Ověří a normalizuje službu z formuláře. */
function validate(input: Service, others: Service[]): Service {
  const name = clean(input.name);
  if (!name) throw new Error('Vyplňte název služby.');
  if (!clean(input.categoryId)) throw new Error('Vyberte kategorii.');

  const onRequest = Boolean(input.price.onRequest);
  let min = onRequest ? 0 : int(input.price.min);
  let max = onRequest ? 0 : int(input.price.max);
  if (!onRequest) {
    if (!Number.isFinite(min) || min < 0) throw new Error('Cena musí být kladné číslo.');
    if (!Number.isFinite(max) || max === 0) max = min;
    if (max < min) [min, max] = [max, min];
  }

  const ids = new Set(others.map((o) => o.id));
  const pick = (list: string[]) => [...new Set(list.filter((id) => ids.has(id)))];
  const up = input.rules.upgrade;
  const upgrade =
    up && clean(up.with) && ids.has(up.with)
      ? {
          with: up.with,
          label: clean(up.label) || `${name} (příplatek)`,
          price: Math.max(0, int(up.price) || 0),
          note: clean(up.note),
        }
      : null;

  const ribbonText = clean(input.ribbon?.text);
  const promoTitle = clean(input.promo?.title);
  const f = input.feature;

  return {
    ...input,
    name,
    categoryId: clean(input.categoryId),
    groupId: orNull(input.groupId),
    orderLabel: orNull(input.orderLabel),
    orderNote: orNull(input.orderNote),
    description: clean(input.description),
    features: input.features.map(clean).filter(Boolean),
    price: { min, max, onRequest, note: orNull(input.price.note) },
    badge: orNull(input.badge),
    ribbon: ribbonText ? { text: ribbonText, tone: input.ribbon?.tone === 'blue' ? 'blue' : 'red' } : null,
    promo: promoTitle ? { title: promoTitle, text: clean(input.promo?.text) } : null,
    feature:
      f && (clean(f.kicker) || clean(f.subtitle) || clean(f.originBadge) || clean(f.warranty))
        ? { kicker: clean(f.kicker), subtitle: clean(f.subtitle), originBadge: clean(f.originBadge), warranty: clean(f.warranty) }
        : null,
    pricingTitle: orNull(input.pricingTitle),
    showInPricing: Boolean(input.showInPricing),
    showInOrder: Boolean(input.showInOrder),
    rules: {
      isPackage: Boolean(input.rules.isPackage),
      requiresPackage: Boolean(input.rules.requiresPackage),
      excludes: pick(input.rules.excludes),
      blockedBy: pick(input.rules.blockedBy),
      blockedNote: orNull(input.rules.blockedNote),
      upgrade,
    },
  };
}

export async function saveService(_prev: Result, form: FormData): Promise<Result> {
  await requireAdmin();
  let savedId = '';
  try {
    const input = JSON.parse(String(form.get('payload') ?? '{}')) as Service;
    const all = await getServices();
    const isNew = !input.id;
    const id = isNew ? uniqueSlug(input.name || 'sluzba', all.map((s) => s.id)) : input.id;
    const others = all.filter((s) => s.id !== id);
    const before = all.find((s) => s.id === id);

    const sortOrder =
      before && before.categoryId === input.categoryId
        ? before.sortOrder
        : Math.max(0, ...all.filter((s) => s.categoryId === input.categoryId).map((s) => s.sortOrder)) + 1;

    const service = validate({ ...input, id, sortOrder }, others);
    must(await db().from('services').upsert(serviceToRow(service)).select('id'));

    // „vylučuje se s“ držíme oboustranně
    const nowEx = new Set(service.rules.excludes);
    for (const o of others) {
      const has = o.rules.excludes.includes(id);
      const should = nowEx.has(o.id);
      if (has === should) continue;
      const excludes = should ? [...o.rules.excludes, id] : o.rules.excludes.filter((x) => x !== id);
      must(await db().from('services').update({ rules: { ...o.rules, excludes } }).eq('id', o.id).select('id'));
    }

    revalidatePath('/', 'layout');
    savedId = id;
    if (!isNew) return { ok: true, message: 'Uloženo.', at: Date.now() };
  } catch (e) {
    return errResult(e);
  }
  redirect(`/sluzby/${savedId}?nova=1`);
}

export async function deleteService(id: string) {
  await requireAdmin();
  const all = await getServices();
  // odebrat odkazy z pravidel ostatních služeb
  for (const o of all) {
    if (o.id === id) continue;
    const r = o.rules;
    const touches = r.excludes.includes(id) || r.blockedBy.includes(id) || r.upgrade?.with === id;
    if (!touches) continue;
    const rules = {
      ...r,
      excludes: r.excludes.filter((x) => x !== id),
      blockedBy: r.blockedBy.filter((x) => x !== id),
      upgrade: r.upgrade?.with === id ? null : r.upgrade,
    };
    must(await db().from('services').update({ rules }).eq('id', o.id).select('id'));
  }
  must(await db().from('services').delete().eq('id', id).select('id'));
  revalidatePath('/', 'layout');
  redirect('/sluzby');
}

export async function toggleVisibility(id: string, field: 'show_in_pricing' | 'show_in_order', value: boolean) {
  await requireAdmin();
  must(await db().from('services').update({ [field]: value }).eq('id', id).select('id'));
  revalidatePath('/', 'layout');
}
