import type { Metadata } from 'next';
import ActionForm from '@/components/ActionForm';
import PageHeader from '@/components/PageHeader';
import SortButtons from '@/components/SortButtons';
import { getCategories, getGroups, getServices } from '@/lib/db';
import type { ServiceCategory, ServiceGroup } from '@/lib/types';
import { saveCategory, saveGroup } from './actions';
import { DeleteCategory, DeleteGroup } from './DeleteButtons';

export const metadata: Metadata = { title: 'Kategorie' };

const LAYOUTS = [
  { value: 'packages', label: 'Karty balíčků (Mytí a interiér)' },
  { value: 'feature', label: 'Zvýrazněný tmavý blok (Okna)' },
  { value: 'addons', label: 'Řádky doplňků (Doplňkové služby)' },
  { value: 'groups', label: 'Podskupiny s ceníkem (Péče o lak)' },
  { value: 'voucher', label: 'Dárkový poukaz' },
];

function CategoryFields({ c }: { c?: ServiceCategory }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <input type="hidden" name="id" value={c?.id ?? ''} />
      <div>
        <label className="label">Název sekce</label>
        <input name="name" className="input" defaultValue={c?.name} required placeholder="Mytí a interiér" />
      </div>
      <div>
        <label className="label">Rozvržení v ceníku</label>
        <select name="layout" className="input" defaultValue={c?.layout ?? 'packages'}>
          {LAYOUTS.map((l) => (
            <option key={l.value} value={l.value}>{l.label}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label">Text v rychlé navigaci</label>
        <input name="navLabel" className="input" defaultValue={c?.navLabel} placeholder="Stejný jako název" />
      </div>
      <div>
        <label className="label">Nadpis ve formuláři objednávky</label>
        <input name="orderTitle" className="input" defaultValue={c?.orderTitle} placeholder="Stejný jako název" />
      </div>
      <div className="md:col-span-2">
        <label className="label">Karta na úvodní stránce</label>
        <input name="teaser" className="input" defaultValue={c?.teaser?.text ?? ''} placeholder="Krátký popis – nechte prázdné, pokud kategorie na úvodu nemá být" />
      </div>
      <div>
        <label className="label">Pořadí ve formuláři objednávky</label>
        <input name="orderSortOrder" type="number" min={1} className="input" defaultValue={c?.orderSortOrder} />
        <span className="hint">V ceníku se řadí šipkami.</span>
      </div>
    </div>
  );
}

function GroupFields({ g, categoryId }: { g?: ServiceGroup; categoryId: string }) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      <input type="hidden" name="id" value={g?.id ?? ''} />
      <input type="hidden" name="categoryId" value={categoryId} />
      <div>
        <label className="label">Název</label>
        <input name="title" className="input" defaultValue={g?.title} required placeholder="Leštění laku" />
      </div>
      <div>
        <label className="label">Popis</label>
        <input name="description" className="input" defaultValue={g?.description} />
      </div>
      <div>
        <label className="label">Původ produktu</label>
        <input name="originBadge" className="input" defaultValue={g?.originBadge ?? ''} placeholder="např. Jižní Korea" />
      </div>
    </div>
  );
}

export default async function CategoriesPage() {
  const [categories, groups, services] = await Promise.all([getCategories(), getGroups(), getServices()]);

  return (
    <>
      <PageHeader title="Kategorie" description="Sekce ceníku a skupiny ve formuláři objednávky. Pořadí v ceníku měníte šipkami." />

      <div className="flex flex-col gap-5">
        {categories.map((c, i) => {
          const count = services.filter((s) => s.categoryId === c.id).length;
          const catGroups = groups.filter((g) => g.categoryId === c.id);
          return (
            <section key={c.id} className="card p-5">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <SortButtons table="service_categories" id={c.id} first={i === 0} last={i === categories.length - 1} />
                <h2 className="text-lg">{c.name}</h2>
                <span className="pill bg-sand">{count} služeb</span>
                <code className="text-xs text-muted">#{c.id}</code>
              </div>
              <ActionForm
                action={saveCategory}
                footer={<DeleteCategory id={c.id} disabled={count > 0} />}
              >
                <CategoryFields c={c} />
              </ActionForm>

              {c.layout === 'groups' && (
                <div className="mt-6 border-t border-line pt-4">
                  <h3 className="mb-3 font-sans text-base font-bold">Podskupiny</h3>
                  <div className="flex flex-col gap-4">
                    {catGroups.map((g, k) => (
                      <div key={g.id} className="rounded-md bg-cream/60 p-3">
                        <div className="mb-2 flex items-center gap-2">
                          <SortButtons table="service_groups" id={g.id} first={k === 0} last={k === catGroups.length - 1} />
                          <span className="font-bold">{g.title}</span>
                        </div>
                        <ActionForm action={saveGroup} submitClass="btn btn-primary btn-sm" footer={<DeleteGroup id={g.id} />}>
                          <GroupFields g={g} categoryId={c.id} />
                        </ActionForm>
                      </div>
                    ))}
                    <details className="rounded-md border border-dashed border-line p-3">
                      <summary className="cursor-pointer font-bold text-blue">+ Přidat podskupinu</summary>
                      <ActionForm action={saveGroup} submitLabel="Přidat" submitClass="btn btn-primary btn-sm" resetOnSuccess className="mt-3">
                        <GroupFields categoryId={c.id} />
                      </ActionForm>
                    </details>
                  </div>
                </div>
              )}
            </section>
          );
        })}

        <details className="card p-5">
          <summary className="cursor-pointer font-serif text-lg font-bold text-blue">+ Přidat kategorii</summary>
          <ActionForm action={saveCategory} submitLabel="Přidat kategorii" resetOnSuccess className="mt-4">
            <CategoryFields />
          </ActionForm>
        </details>
      </div>
    </>
  );
}
