import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/PageHeader';
import { getCategories, getGroups, getService, getServices, getSiteInfo } from '@/lib/db';
import ServiceForm from '../ServiceForm';

export const metadata: Metadata = { title: 'Úprava služby' };

export default async function EditServicePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ nova?: string }>;
}) {
  const [{ id }, { nova }] = await Promise.all([params, searchParams]);
  const [service, categories, groups, services, site] = await Promise.all([
    getService(id),
    getCategories(),
    getGroups(),
    getServices(),
    getSiteInfo(),
  ]);
  if (!service) notFound();

  return (
    <>
      <PageHeader
        title={service.name}
        description={`Odkaz na objednávku s touto službou: ${site.siteUrl || ''}/objednavka?sluzba=${service.id}`}
      />
      <ServiceForm key={service.id} initial={service} categories={categories} groups={groups} services={services} created={nova === '1'} />
    </>
  );
}
