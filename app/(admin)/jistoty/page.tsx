import type { Metadata } from 'next';
import ListEditor from '@/components/ListEditor';
import PageHeader from '@/components/PageHeader';
import { getPromises } from '@/lib/db';
import { savePromises } from '../list-actions';

export const metadata: Metadata = { title: 'Tři jistoty' };

export default async function PromisesPage() {
  const promises = await getPromises();
  return (
    <>
      <PageHeader title="Tři jistoty" description="Pás pod nadpisem ceníku (Cenu sdělíme předem, Záruka 12 měsíců…)." />
      <ListEditor
        action={savePromises}
        addLabel="Přidat jistotu"
        columns={[
          { key: 'title', label: 'Nadpis', placeholder: 'Cenu sdělíme předem', width: '1fr' },
          { key: 'text', label: 'Text', type: 'textarea', placeholder: 'I případný příplatek oznámíme předem.', width: '1.6fr' },
        ]}
        initial={promises.map((p) => ({ id: p.id, title: p.title, text: p.text }))}
      />
    </>
  );
}
