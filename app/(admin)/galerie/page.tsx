import type { Metadata } from 'next';
import ActionForm from '@/components/ActionForm';
import PageHeader from '@/components/PageHeader';
import SortButtons from '@/components/SortButtons';
import { getPhotos } from '@/lib/db';
import { photoUrl } from '@/lib/format';
import { savePhoto, uploadPhoto } from './actions';
import DeletePhoto from './DeletePhoto';

export const metadata: Metadata = { title: 'Galerie' };

export default async function GalleryPage() {
  const photos = await getPhotos();

  return (
    <>
      <PageHeader
        title="Galerie"
        description="Fotky na stránce Galerie. Nahrajte originál z mobilu – automaticky se otočí, zmenší a převede do rychlého formátu pro web."
      />

      <details className="card mb-6 p-5" open={photos.length === 0}>
        <summary className="cursor-pointer font-serif text-lg font-bold text-blue">+ Nahrát novou fotku</summary>
        <ActionForm action={uploadPhoto} submitLabel="Nahrát fotku" resetOnSuccess className="mt-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="label" htmlFor="file">Fotka</label>
              <input id="file" name="file" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif" className="input py-2" required />
              <span className="hint">JPG, PNG, WebP nebo HEIC. Velké fotky se před nahráním samy zmenší. Ideálně na výšku (galerie fotky ořízne na čtverec).</span>
            </div>
            <div>
              <label className="label" htmlFor="title">Název</label>
              <input id="title" name="title" className="input" placeholder="např. Audi A7" required />
            </div>
            <div>
              <label className="label" htmlFor="alt">Popis pro nevidomé a Google</label>
              <input id="alt" name="alt" className="input" placeholder="Červené Audi A7 po detailingu v naší dílně" />
            </div>
            <label className="check">
              <input type="checkbox" name="published" defaultChecked /> Hned zveřejnit
            </label>
          </div>
        </ActionForm>
      </details>

      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((p, i) => (
          <li key={p.id} className={`card overflow-hidden ${p.published ? '' : 'opacity-70'}`}>
            <div className="relative aspect-square bg-sand">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photoUrl(p.src, p.widths[0])} alt={p.alt} className="h-full w-full object-cover" loading="lazy" />
              {!p.published && <span className="pill absolute top-2 left-2 bg-navy text-cream">Skrytá</span>}
              <span className="absolute top-2 right-2"><SortButtons table="gallery_photos" id={p.id} first={i === 0} last={i === photos.length - 1} /></span>
            </div>
            <ActionForm action={savePhoto} submitClass="btn btn-primary btn-sm" className="p-4" footer={<DeletePhoto id={p.id} />}>
              <input type="hidden" name="id" value={p.id} />
              <div className="flex flex-col gap-3">
                <div>
                  <label className="label">Název</label>
                  <input name="title" className="input" defaultValue={p.title} required />
                </div>
                <div>
                  <label className="label">Popis (alt)</label>
                  <input name="alt" className="input" defaultValue={p.alt} />
                </div>
                <label className="check">
                  <input type="checkbox" name="published" defaultChecked={p.published} /> Zveřejněná
                </label>
                <div>
                  <label className="label">Vyměnit fotku</label>
                  <input name="file" type="file" accept="image/*" className="input py-1.5 text-sm" />
                </div>
                <p className="text-xs text-muted">
                  {p.width}×{p.height} px · varianty {p.widths.join(', ')} px
                </p>
              </div>
            </ActionForm>
          </li>
        ))}
      </ul>
    </>
  );
}
