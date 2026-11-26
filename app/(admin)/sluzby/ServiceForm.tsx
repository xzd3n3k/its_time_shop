'use client';

import Link from 'next/link';
import { useActionState, useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import ConfirmButton from '@/components/ConfirmButton';
import type { Service, ServiceCategory, ServiceGroup } from '@/lib/types';
import { deleteService, saveService } from './actions';

const Section = ({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) => (
  <fieldset className="card min-w-0 p-5">
    <legend className="sr-only">{title}</legend>
    <h2 className="text-lg">{title}</h2>
    {hint && <p className="mb-4 text-sm text-muted">{hint}</p>}
    <div className={hint ? '' : 'mt-4'}>{children}</div>
  </fieldset>
);

export default function ServiceForm({
  initial,
  categories,
  groups,
  services,
  created,
}: {
  initial: Service;
  categories: ServiceCategory[];
  groups: ServiceGroup[];
  services: Service[];
  created?: boolean;
}) {
  const [s, setS] = useState<Service>(initial);
  const [state, action, pending] = useActionState(saveService, null);
  const [msg, setMsg] = useState<string | null>(created ? 'Služba vytvořena.' : null);

  useEffect(() => {
    if (state) setMsg(state.message);
  }, [state]);
  useEffect(() => {
    if (!msg || (state && !state.ok)) return;
    const t = setTimeout(() => setMsg(null), 3500);
    return () => clearTimeout(t);
  }, [msg, state]);

  const set = <K extends keyof Service>(k: K, v: Service[K]) => setS((p) => ({ ...p, [k]: v }));
  const setRules = <K extends keyof Service['rules']>(k: K, v: Service['rules'][K]) => setS((p) => ({ ...p, rules: { ...p.rules, [k]: v } }));
  const setPrice = <K extends keyof Service['price']>(k: K, v: Service['price'][K]) => setS((p) => ({ ...p, price: { ...p.price, [k]: v } }));

  const category = categories.find((c) => c.id === s.categoryId);
  const catGroups = groups.filter((g) => g.categoryId === s.categoryId);
  const others = useMemo(() => services.filter((o) => o.id !== s.id), [services, s.id]);
  const isRange = s.price.max > s.price.min;
  const [range, setRange] = useState(isRange);

  const toggleIn = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const ok = state?.ok ?? (created ? true : undefined);

  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="payload" value={JSON.stringify(s)} />

      <Section title="Základ">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="label" htmlFor="name">Název</label>
            <input id="name" className="input" value={s.name} required onChange={(e) => set('name', e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="cat">Kategorie</label>
            <select id="cat" className="input" value={s.categoryId} onChange={(e) => setS((p) => ({ ...p, categoryId: e.target.value, groupId: null }))}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          {category?.layout === 'groups' && (
            <div>
              <label className="label" htmlFor="grp">Podskupina</label>
              <select id="grp" className="input" value={s.groupId ?? ''} onChange={(e) => set('groupId', e.target.value || null)}>
                <option value="">— bez podskupiny (v ceníku se nezobrazí) —</option>
                {catGroups.map((g) => (
                  <option key={g.id} value={g.id}>{g.title}</option>
                ))}
              </select>
            </div>
          )}
          <div className="md:col-span-2">
            <label className="label" htmlFor="desc">Popis</label>
            <textarea id="desc" className="input" rows={3} value={s.description} onChange={(e) => set('description', e.target.value)} />
          </div>
        </div>

        <div className="mt-5">
          <span className="label">Co služba obsahuje (body seznamu)</span>
          <ul className="flex flex-col gap-2">
            {s.features.map((f, i) => (
              <li key={i} className="flex gap-2">
                <input
                  className="input"
                  value={f}
                  aria-label={`Bod ${i + 1}`}
                  onChange={(e) => set('features', s.features.map((x, k) => (k === i ? e.target.value : x)))}
                />
                <button type="button" className="icon-btn mt-1.5" aria-label="Nahoru" disabled={i === 0}
                  onClick={() => { const c = [...s.features]; [c[i - 1], c[i]] = [c[i], c[i - 1]]; set('features', c); }}>
                  <ChevronUp size={16} />
                </button>
                <button type="button" className="icon-btn mt-1.5" aria-label="Dolů" disabled={i === s.features.length - 1}
                  onClick={() => { const c = [...s.features]; [c[i + 1], c[i]] = [c[i], c[i + 1]]; set('features', c); }}>
                  <ChevronDown size={16} />
                </button>
                <button type="button" className="icon-btn mt-1.5 text-red hover:border-red" aria-label="Odebrat bod"
                  onClick={() => set('features', s.features.filter((_, k) => k !== i))}>
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="btn btn-ghost btn-sm mt-2" onClick={() => set('features', [...s.features, ''])}>
            <Plus size={15} aria-hidden /> Přidat bod
          </button>
        </div>
      </Section>

      <Section title="Cena">
        <div className="flex flex-wrap gap-5">
          <label className="check">
            <input type="checkbox" checked={s.price.onRequest} onChange={(e) => setPrice('onRequest', e.target.checked)} />
            Cena dle domluvy (např. dárkový poukaz)
          </label>
          {!s.price.onRequest && (
            <label className="check">
              <input type="checkbox" checked={range} onChange={(e) => { setRange(e.target.checked); if (!e.target.checked) setPrice('max', s.price.min); }} />
              Cenové rozpětí (od – do)
            </label>
          )}
        </div>
        {!s.price.onRequest && (
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div>
              <label className="label" htmlFor="pmin">{range ? 'Cena od (Kč)' : 'Cena (Kč)'}</label>
              <input id="pmin" type="number" min={0} className="input" value={s.price.min}
                onChange={(e) => { const v = Number(e.target.value); setS((p) => ({ ...p, price: { ...p.price, min: v, max: range ? Math.max(p.price.max, v) : v } })); }} />
              <span className="hint">0 = zdarma</span>
            </div>
            {range && (
              <div>
                <label className="label" htmlFor="pmax">Cena do (Kč)</label>
                <input id="pmax" type="number" min={s.price.min} className="input" value={s.price.max} onChange={(e) => setPrice('max', Number(e.target.value))} />
              </div>
            )}
            <div>
              <label className="label" htmlFor="pnote">Poznámka k ceně</label>
              <input id="pnote" className="input" value={s.price.note ?? ''} placeholder="např. Cena podle stavu" onChange={(e) => setPrice('note', e.target.value)} />
            </div>
          </div>
        )}
      </Section>

      <Section title="Vzhled v ceníku">
        <div className="mb-4 flex flex-wrap gap-5">
          <label className="check"><input type="checkbox" checked={s.showInPricing} onChange={(e) => set('showInPricing', e.target.checked)} /> Zobrazit v ceníku</label>
          <label className="check"><input type="checkbox" checked={s.showInOrder} onChange={(e) => set('showInOrder', e.target.checked)} /> Nabízet v objednávce</label>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="label" htmlFor="badge">Štítek</label>
            <input id="badge" className="input" value={s.badge ?? ''} placeholder="např. Akce, Doplněk" onChange={(e) => set('badge', e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="ptitle">Nadpis karty, pokud se liší od názvu</label>
            <input id="ptitle" className="input" value={s.pricingTitle ?? ''} placeholder="např. Darujte lesk" onChange={(e) => set('pricingTitle', e.target.value)} />
          </div>
          {category?.layout === 'packages' && (
            <>
              <div>
                <label className="label" htmlFor="ribbon">Pruh nad kartou</label>
                <input id="ribbon" className="input" value={s.ribbon?.text ?? ''} placeholder="např. ★ Nejdůkladnější mytí u nás"
                  onChange={(e) => set('ribbon', { text: e.target.value, tone: s.ribbon?.tone ?? 'red' })} />
              </div>
              <div>
                <label className="label" htmlFor="tone">Barva pruhu a tlačítka</label>
                <select id="tone" className="input" value={s.ribbon?.tone ?? 'red'} disabled={!s.ribbon?.text}
                  onChange={(e) => set('ribbon', { text: s.ribbon?.text ?? '', tone: e.target.value as 'red' | 'blue' })}>
                  <option value="red">Červená</option>
                  <option value="blue">Modrá</option>
                </select>
              </div>
            </>
          )}
        </div>

        {category?.layout === 'feature' && (
          <div className="mt-5 grid gap-4 rounded-md bg-navy p-4 text-cream md:grid-cols-2">
            <p className="text-sm text-gold-light md:col-span-2">Tmavý zvýrazněný blok (jako Keramická ochrana oken)</p>
            {(['kicker', 'subtitle', 'originBadge', 'warranty'] as const).map((k) => (
              <label key={k} className="block">
                <span className="mb-1 block text-sm font-bold">
                  {{ kicker: 'Nadpisek', subtitle: 'Podtitul (zlatě)', originBadge: 'Štítek původu', warranty: 'Záruka' }[k]}
                </span>
                <input className="input" value={s.feature?.[k] ?? ''}
                  onChange={(e) => set('feature', { kicker: '', subtitle: '', originBadge: '', warranty: '', ...s.feature, [k]: e.target.value })} />
              </label>
            ))}
          </div>
        )}
      </Section>

      <Section title="Akce na úvodní stránce" hint="Vyplněný nadpis = služba se ukáže v červeném bloku „Akce“ na úvodu (zobrazuje se první taková služba).">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="label" htmlFor="promoT">Nadpis akce</label>
            <input id="promoT" className="input" value={s.promo?.title ?? ''} placeholder="např. Zimní balíček"
              onChange={(e) => set('promo', { title: e.target.value, text: s.promo?.text ?? '' })} />
          </div>
          <div>
            <label className="label" htmlFor="promoX">Krátký text</label>
            <input id="promoX" className="input" value={s.promo?.text ?? ''} disabled={!s.promo?.title}
              onChange={(e) => set('promo', { title: s.promo?.title ?? '', text: e.target.value })} />
          </div>
        </div>
      </Section>

      <Section title="Objednávka a pravidla kombinací" hint="Jak se služba chová ve formuláři objednávky na webu.">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="label" htmlFor="olabel">Název ve formuláři, pokud se liší</label>
            <input id="olabel" className="input" value={s.orderLabel ?? ''} placeholder="např. Keramická ochrana laku – základní" onChange={(e) => set('orderLabel', e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="onote">Zvýrazněná poznámka</label>
            <input id="onote" className="input" value={s.orderNote ?? ''} placeholder="např. doporučujeme" onChange={(e) => set('orderNote', e.target.value)} />
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2">
          <label className="check">
            <input type="checkbox" checked={s.rules.isPackage} onChange={(e) => setRules('isPackage', e.target.checked)} />
            Je balíček, ke kterému lze přidat doplňky
          </label>
          <label className="check">
            <input type="checkbox" checked={s.rules.requiresPackage} onChange={(e) => setRules('requiresPackage', e.target.checked)} />
            Doplněk – lze objednat jen s některým balíčkem
          </label>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div>
            <span className="label">Vylučuje se s (vybere se jen jedna z nich)</span>
            <div className="flex max-h-56 flex-col gap-1.5 overflow-y-auto rounded-md border border-line p-3">
              {others.map((o) => (
                <label key={o.id} className="check text-sm">
                  <input type="checkbox" checked={s.rules.excludes.includes(o.id)} onChange={() => setRules('excludes', toggleIn(s.rules.excludes, o.id))} />
                  {o.orderLabel ?? o.name}
                </label>
              ))}
            </div>
            <span className="hint">Nastaví se automaticky i u druhé služby.</span>
          </div>
          <div>
            <span className="label">Nelze objednat, pokud je vybráno</span>
            <div className="flex max-h-56 flex-col gap-1.5 overflow-y-auto rounded-md border border-line p-3">
              {others.map((o) => (
                <label key={o.id} className="check text-sm">
                  <input type="checkbox" checked={s.rules.blockedBy.includes(o.id)} onChange={() => setRules('blockedBy', toggleIn(s.rules.blockedBy, o.id))} />
                  {o.orderLabel ?? o.name}
                </label>
              ))}
            </div>
            <input className="input mt-2" value={s.rules.blockedNote ?? ''} placeholder="Důvod, např. nelze se zimním balíčkem"
              aria-label="Důvod blokace" disabled={!s.rules.blockedBy.length} onChange={(e) => setRules('blockedNote', e.target.value)} />
          </div>
        </div>

        <div className="mt-5 rounded-md bg-cream/60 p-4">
          <label className="check font-bold">
            <input type="checkbox" checked={!!s.rules.upgrade}
              onChange={(e) => setRules('upgrade', e.target.checked ? { with: others[0]?.id ?? '', label: '', price: 0, note: '' } : null)} />
            S jinou službou se mění na příplatek
          </label>
          <p className="hint">Např. Detailní mytí s balíčkem Venek i vnitřek stojí jen +999 Kč (balíček už obsahuje základní mytí).</p>
          {s.rules.upgrade && (
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <label className="block">
                <span className="label">Když je vybrána služba</span>
                <select className="input" value={s.rules.upgrade.with} onChange={(e) => setRules('upgrade', { ...s.rules.upgrade!, with: e.target.value })}>
                  {others.map((o) => (
                    <option key={o.id} value={o.id}>{o.orderLabel ?? o.name}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="label">Příplatek (Kč)</span>
                <input type="number" min={0} className="input" value={s.rules.upgrade.price} onChange={(e) => setRules('upgrade', { ...s.rules.upgrade!, price: Number(e.target.value) })} />
              </label>
              <label className="block">
                <span className="label">Název ve formuláři</span>
                <input className="input" value={s.rules.upgrade.label} placeholder="Detailní mytí místo základního" onChange={(e) => setRules('upgrade', { ...s.rules.upgrade!, label: e.target.value })} />
              </label>
              <label className="block">
                <span className="label">Poznámka</span>
                <input className="input" value={s.rules.upgrade.note} placeholder="v balíčku je základní mytí" onChange={(e) => setRules('upgrade', { ...s.rules.upgrade!, note: e.target.value })} />
              </label>
            </div>
          )}
        </div>
      </Section>

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-3 border-t border-line bg-cream/95 px-4 py-3 backdrop-blur md:mx-0 md:rounded-md md:border">
        <button className="btn btn-primary" disabled={pending}>{pending ? 'Ukládám…' : s.id ? 'Uložit službu' : 'Vytvořit službu'}</button>
        <Link href="/sluzby" className="btn btn-ghost">Zpět na seznam</Link>
        {msg && (
          <span role="status" className={ok === false ? 'font-bold text-red' : 'font-bold text-ok'}>
            {ok === false ? '' : '✓ '}{msg}
          </span>
        )}
        {s.id && (
          <span className="ml-auto">
            <ConfirmButton onConfirm={() => deleteService(s.id)} label="Smazat službu" confirmLabel="Opravdu smazat službu?" />
          </span>
        )}
      </div>
    </form>
  );
}
