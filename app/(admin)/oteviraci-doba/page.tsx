import type { Metadata } from 'next';
import ListEditor from '@/components/ListEditor';
import PageHeader from '@/components/PageHeader';
import { getHours } from '@/lib/db';
import { saveHours } from '../list-actions';

export const metadata: Metadata = { title: 'Otevírací doba' };

export default async function HoursPage() {
  const hours = await getHours();
  return (
    <>
      <PageHeader title="Otevírací doba" description="Zobrazuje se v patičce všech stránek a na stránce Kontakty." />
      <ListEditor
        action={saveHours}
        addLabel="Přidat den"
        columns={[
          { key: 'days', label: 'Dny', placeholder: 'Pondělí – Pátek' },
          { key: 'time', label: 'Čas', placeholder: '8:00 – 18:00 nebo Po domluvě' },
        ]}
        initial={hours.map((h) => ({ id: h.id, days: h.days, time: h.time }))}
      />
    </>
  );
}
