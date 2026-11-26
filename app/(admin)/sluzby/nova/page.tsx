import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import { emptyRules, getCategories, getGroups, getServices } from '@/lib/db';
import type { Service } from '@/lib/types';
import ServiceForm from '../ServiceForm';

export const metadata: Metadata = { title: 'Nová služba' };

export default async function NewServicePage({ searchParams }: { searchParams: Promise<{ kategorie?: string }> }) {
  const [{ kategorie }, categories, groups, services] = await Promise.all([searchParams, getCategories(), getGroups(), getServices()]);
  const blank: Service = {
    id: '',
    categoryId: categories.find((c) => c.id === kategorie)?.id ?? categories[0]?.id ?? '',
    groupId: null,
    name: '',
    orderLabel: null,
    orderNote: null,
    description: '',
    features: [],
    price: { min: 0, max: 0, onRequest: false, note: null },
    badge: null,
    ribbon: null,
    promo: null,
    feature: null,
    pricingTitle: null,
    showInPricing: true,
    showInOrder: true,
    rules: emptyRules(),
    sortOrder: 0,
  };
  return (
    <>
      <PageHeader title="Nová služba" />
      <ServiceForm initial={blank} categories={categories} groups={groups} services={services} />
    </>
  );
}
