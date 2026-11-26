import 'server-only';
import sharp from 'sharp';
import { db } from './db';

export const PHOTO_WIDTHS = [480, 960, 1600];
const BUCKET = 'gallery';

/**
 * Zpracuje nahranou fotku: otočí podle EXIF, vytvoří WebP varianty 480/960/1600 px
 * (jen menší nebo rovné originálu) a nahraje je do Supabase Storage.
 * Vrací základ URL (`${src}-${w}.webp`), šířky a rozměry originálu.
 */
export async function processPhoto(id: string, file: File) {
  const input = Buffer.from(await file.arrayBuffer());
  const base = sharp(input, { failOn: 'error' }).rotate();
  const meta = await base.metadata();
  // po .rotate() mohou být rozměry prohozené (fotky na výšku z mobilu)
  const swap = (meta.orientation ?? 1) >= 5;
  const width = (swap ? meta.height : meta.width) ?? 0;
  const height = (swap ? meta.width : meta.height) ?? 0;
  if (!width || !height) throw new Error('Soubor není platný obrázek.');

  const widths = PHOTO_WIDTHS.filter((w) => w <= width);
  if (!widths.length) widths.push(width); // malý obrázek → jedna varianta v původní velikosti

  const version = Date.now().toString(36); // nová URL při výměně fotky (obejde cache)
  const path = `${id}-${version}`;
  for (const w of widths) {
    const buf = await sharp(input).rotate().resize({ width: w }).webp({ quality: 78, effort: 5 }).toBuffer();
    const { error } = await db().storage.from(BUCKET).upload(`${path}-${w}.webp`, buf, {
      contentType: 'image/webp',
      cacheControl: '31536000',
      upsert: true,
    });
    if (error) throw new Error(`Nahrání fotky selhalo: ${error.message}`);
  }

  const { data } = db().storage.from(BUCKET).getPublicUrl(path);
  return { src: data.publicUrl, widths, width, height };
}

/** smaže soubory fotky z úložiště (jen fotky nahrané adminem, ne ty uložené přímo na webu) */
export async function deletePhotoFiles(src: string, widths: number[]) {
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const i = src.indexOf(marker);
  if (i === -1) return;
  const path = src.slice(i + marker.length);
  await db().storage.from(BUCKET).remove(widths.map((w) => `${path}-${w}.webp`));
}
