import type { Metadata } from 'next';
import ActionForm from '@/components/ActionForm';
import PageHeader from '@/components/PageHeader';
import { getPhotos, getSiteInfo } from '@/lib/db';
import type { GalleryPhoto } from '@/lib/types';
import { saveHome } from '../galerie/actions';
import PhotoSelect from './PhotoSelect';

export const metadata: Metadata = { title: 'Úvodní stránka' };

const HERO_POSITIONS = ['Nahoře vlevo', 'Nahoře vpravo', 'Uprostřed vlevo', 'Uprostřed vpravo', 'Dole vlevo', 'Dole vpravo'];

export default async function HomePage() {
  const [site, photos] = await Promise.all([getSiteInfo(), getPhotos()]);
  const published: GalleryPhoto[] = photos.filter((p) => p.published);

  return (
    <>
      <PageHeader
        title="Úvodní stránka"
        description="Vyberte, které fotky z galerie se ukážou na úvodu. Akční nabídku nastavíte u konkrétní služby (sekce „Akce na úvodní stránce“)."
      />
      <ActionForm action={saveHome} className="flex flex-col gap-6">
        <section className="card p-5">
          <h2 className="text-lg">Mozaika vedle nadpisu</h2>
          <p className="mb-4 text-sm text-muted">6 šestiúhelníků, prostřední je vždy logo.</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {HERO_POSITIONS.map((label, i) => (
              <PhotoSelect key={i} name={`hero${i}`} label={label} photos={published} value={site.heroMosaic[i] ?? ''} />
            ))}
          </div>
        </section>
        <section className="card p-5">
          <h2 className="text-lg">Sekce „Naše práce“</h2>
          <p className="mb-4 text-sm text-muted">3 fotky s odkazem na celou galerii.</p>
          <div className="grid gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <PhotoSelect key={i} name={`work${i}`} label={`${i + 1}. fotka`} photos={published} value={site.homeWork[i] ?? ''} />
            ))}
          </div>
        </section>
      </ActionForm>
    </>
  );
}
