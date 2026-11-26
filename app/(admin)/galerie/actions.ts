'use server';

import { revalidatePath } from 'next/cache';
import { db, getPhotos, getSiteInfo, must } from '@/lib/db';
import { deletePhotoFiles, processPhoto } from '@/lib/images';
import { errResult, okResult, type Result } from '@/lib/result';
import { requireAdmin } from '@/lib/session';
import { uniqueSlug } from '@/lib/slug';

const str = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/avif'];

function getFile(f: FormData): File | null {
  const file = f.get('file');
  if (!(file instanceof File) || file.size === 0) return null;
  if (file.size > MAX_BYTES) throw new Error('Fotka je po zmenšení stále větší než 5 MB – zkuste ji uložit jako JPG.');
  if (file.type && !TYPES.includes(file.type)) throw new Error('Podporované formáty: JPG, PNG, WebP, HEIC, AVIF.');
  return file;
}

export async function uploadPhoto(_prev: Result, f: FormData): Promise<Result> {
  await requireAdmin();
  try {
    const file = getFile(f);
    if (!file) return errResult('Vyberte fotku.');
    const title = str(f, 'title');
    if (!title) return errResult('Vyplňte název (např. model vozu).');

    const photos = await getPhotos();
    const id = uniqueSlug(title, photos.map((p) => p.id));
    const img = await processPhoto(id, file);

    must(
      await db()
        .from('gallery_photos')
        .insert({
          id,
          title,
          alt: str(f, 'alt') || `${title} po detailingu v naší dílně`,
          src: img.src,
          widths: img.widths,
          width: img.width,
          height: img.height,
          published: f.get('published') === 'on',
          sort_order: Math.max(0, ...photos.map((p) => p.sortOrder)) + 1,
        })
        .select('id'),
    );
    revalidatePath('/', 'layout');
    return okResult('Fotka nahrána.');
  } catch (e) {
    return errResult(e);
  }
}

export async function savePhoto(_prev: Result, f: FormData): Promise<Result> {
  await requireAdmin();
  try {
    const id = str(f, 'id');
    const title = str(f, 'title');
    if (!title) return errResult('Vyplňte název.');
    const update: Record<string, unknown> = { title, alt: str(f, 'alt'), published: f.get('published') === 'on' };

    const file = getFile(f);
    if (file) {
      const old = (await getPhotos()).find((p) => p.id === id);
      const img = await processPhoto(id, file);
      Object.assign(update, { src: img.src, widths: img.widths, width: img.width, height: img.height });
      if (old) await deletePhotoFiles(old.src, old.widths);
    }

    must(await db().from('gallery_photos').update(update).eq('id', id).select('id'));
    revalidatePath('/', 'layout');
    return okResult(file ? 'Fotka vyměněna.' : 'Uloženo.');
  } catch (e) {
    return errResult(e);
  }
}

export async function deletePhoto(id: string) {
  await requireAdmin();
  const photo = (await getPhotos()).find((p) => p.id === id);
  if (!photo) return;
  const site = await getSiteInfo();
  // odebrat z výběru na úvodní stránce
  if (site.heroMosaic.includes(id) || site.homeWork.includes(id)) {
    must(
      await db()
        .from('site')
        .update({ hero_mosaic: site.heroMosaic.filter((x) => x !== id), home_work: site.homeWork.filter((x) => x !== id) })
        .eq('id', 1)
        .select('id'),
    );
  }
  must(await db().from('gallery_photos').delete().eq('id', id).select('id'));
  await deletePhotoFiles(photo.src, photo.widths);
  revalidatePath('/', 'layout');
}

export async function saveHome(_prev: Result, f: FormData): Promise<Result> {
  await requireAdmin();
  try {
    const published = new Set((await getPhotos()).filter((p) => p.published).map((p) => p.id));
    const list = (prefix: string, n: number) =>
      Array.from({ length: n }, (_, i) => str(f, `${prefix}${i}`)).filter((id) => published.has(id));
    const heroMosaic = list('hero', 6);
    const homeWork = list('work', 3);
    if (new Set(heroMosaic).size !== heroMosaic.length) return errResult('V mozaice je stejná fotka vícekrát.');
    if (new Set(homeWork).size !== homeWork.length) return errResult('V „Naše práce“ je stejná fotka vícekrát.');
    must(await db().from('site').update({ hero_mosaic: heroMosaic, home_work: homeWork }).eq('id', 1).select('id'));
    revalidatePath('/', 'layout');
    return okResult();
  } catch (e) {
    return errResult(e);
  }
}
