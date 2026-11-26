import Link from 'next/link';
import type { Metadata } from 'next';
import { Building2, Clock, Home, Images, ListChecks, Tags } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { getCategories, getHours, getPhotos, getPublishState, getServices, getSiteInfo } from '@/lib/db';
import { dateTime } from '@/lib/format';

export const metadata: Metadata = { title: 'Přehled' };

export default async function Dashboard() {
  const [services, categories, photos, hours, site, state] = await Promise.all([
    getServices(),
    getCategories(),
    getPhotos(),
    getHours(),
    getSiteInfo(),
    getPublishState(),
  ]);

  const tiles = [
    { href: '/sluzby', icon: ListChecks, title: 'Služby a ceník', text: `${services.length} služeb, ${services.filter((s) => s.promo).length} v akci` },
    { href: '/kategorie', icon: Tags, title: 'Kategorie', text: `${categories.length} sekcí ceníku` },
    { href: '/galerie', icon: Images, title: 'Galerie', text: `${photos.filter((p) => p.published).length} zveřejněných fotek z ${photos.length}` },
    { href: '/uvod', icon: Home, title: 'Úvodní stránka', text: 'Fotky v mozaice a v sekci „Naše práce“' },
    { href: '/firma', icon: Building2, title: 'Firma a kontakty', text: `${site.phone || '—'} · ${site.email || '—'}` },
    { href: '/oteviraci-doba', icon: Clock, title: 'Otevírací doba', text: hours.map((h) => `${h.days}: ${h.time}`).join(' · ') || '—' },
  ];

  return (
    <>
      <PageHeader title="Přehled" description="Tady upravíte obsah webu itstime.cz. Změny se na web dostanou až po kliknutí na „Publikovat na web“." />

      <section className="card mb-8 p-5">
        <h2 className="mb-2 text-lg">Stav webu</h2>
        <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[max-content_1fr]">
          <dt className="font-bold">Poslední úprava obsahu</dt>
          <dd>{dateTime(state.contentUpdatedAt)}</dd>
          <dt className="font-bold">Poslední publikace</dt>
          <dd>{dateTime(state.publishedAt)}</dd>
          <dt className="font-bold">Stav</dt>
          <dd className={state.dirty ? 'font-bold text-red-dark' : 'font-bold text-ok'}>
            {state.dirty ? 'Čekají nepublikované změny' : 'Web je aktuální'}
          </dd>
        </dl>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map(({ href, icon: Icon, title, text }) => (
          <Link key={href} href={href} className="card group flex gap-4 p-5 no-underline transition-colors hover:border-gold">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-sand text-blue group-hover:bg-gold-light">
              <Icon size={22} aria-hidden />
            </span>
            <span>
              <span className="block font-serif font-bold text-navy">{title}</span>
              <span className="block text-sm text-muted">{text}</span>
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
