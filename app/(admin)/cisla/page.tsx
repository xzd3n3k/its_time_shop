import type { Metadata } from 'next';
import ListEditor from '@/components/ListEditor';
import PageHeader from '@/components/PageHeader';
import { getStats } from '@/lib/db';
import { saveStats } from '../list-actions';

export const metadata: Metadata = { title: 'Čísla' };

export default async function StatsPage() {
  const stats = await getStats();
  return (
    <>
      <PageHeader
        title="Čísla"
        description="Statistiky na úvodní stránce a animovaný pás v galerii (např. 360+ realizovaných zakázek). Nejlépe vypadají 4 položky."
      />
      <ListEditor
        action={saveStats}
        addLabel="Přidat číslo"
        columns={[
          { key: 'value', label: 'Hodnota', type: 'number', step: 'any', width: '120px', placeholder: '360' },
          { key: 'suffix', label: 'Přípona', width: '90px', placeholder: '+' },
          { key: 'decimals', label: 'Desetinná místa', type: 'number', width: '130px', placeholder: '0' },
          { key: 'label', label: 'Popisek', placeholder: 'Realizovaných zakázek' },
        ]}
        initial={stats.map((s) => ({ id: s.id, value: String(s.value), suffix: s.suffix, decimals: String(s.decimals), label: s.label }))}
      />
      <p className="hint mt-3">Desetinná místa: 0 pro „360“, 1 pro „5.0“. Přípona se přidá za číslo (např. „+“).</p>
    </>
  );
}
