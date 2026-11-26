import Link from 'next/link';
import type { Metadata } from 'next';
import { Pencil, Plus } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import SortButtons from '@/components/SortButtons';
import { getCategories, getGroups, getServices } from '@/lib/db';
import { priceLabel } from '@/lib/format';
import VisibilityToggle from './VisibilityToggle';

export const metadata: Metadata = { title: 'Služby a ceník' };

export default async function ServicesPage() {
  const [categories, groups, services] = await Promise.all([getCategories(), getGroups(), getServices()]);

  return (
    <>
      <PageHeader
        title="Služby a ceník"
        description="Ceník, karty na webu i formulář objednávky se skládají z těchto služeb. Pořadí v kategorii měníte šipkami."
        actions={
          <Link href="/sluzby/nova" className="btn btn-primary">
            <Plus size={16} aria-hidden /> Nová služba
          </Link>
        }
      />

      <div className="flex flex-col gap-6">
        {categories.map((c) => {
          const list = services.filter((s) => s.categoryId === c.id);
          return (
            <section key={c.id} className="card overflow-hidden">
              <h2 className="border-b border-line bg-sand px-5 py-3 text-lg">{c.name}</h2>
              {list.length === 0 ? (
                <p className="px-5 py-4 text-muted">Zatím žádné služby.</p>
              ) : (
                <ul>
                  {list.map((s, i) => {
                    const group = groups.find((g) => g.id === s.groupId);
                    return (
                      <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-5 py-3 last:border-0">
                        <SortButtons table="services" id={s.id} first={i === 0} last={i === list.length - 1} />
                        <div className="min-w-0 flex-1">
                          <Link href={`/sluzby/${s.id}`} className="font-bold text-navy no-underline hover:text-blue">
                            {s.orderLabel ?? s.name}
                          </Link>
                          <div className="flex flex-wrap gap-1.5 text-xs">
                            {group && <span className="pill bg-sand">{group.title}</span>}
                            {s.badge && <span className="pill bg-red text-white">{s.badge}</span>}
                            {s.promo && <span className="pill bg-gold-light">Akce na úvodu</span>}
                            {s.rules.isPackage && <span className="pill bg-blue text-white">Balíček</span>}
                            {s.rules.requiresPackage && <span className="pill bg-sand">Jen s balíčkem</span>}
                          </div>
                        </div>
                        <span className="font-serif font-bold whitespace-nowrap text-blue">{priceLabel(s.price)}</span>
                        <span className="flex flex-wrap gap-3 text-sm">
                          <VisibilityToggle id={s.id} field="show_in_pricing" value={s.showInPricing} label="V ceníku" />
                          <VisibilityToggle id={s.id} field="show_in_order" value={s.showInOrder} label="V objednávce" />
                        </span>
                        <Link href={`/sluzby/${s.id}`} className="icon-btn" aria-label={`Upravit ${s.name}`}>
                          <Pencil size={15} />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
