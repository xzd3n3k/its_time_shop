'use server';

import { revalidatePath } from 'next/cache';
import { db, must } from '@/lib/db';
import { errResult, okResult, type Result } from '@/lib/result';
import { requireAdmin } from '@/lib/session';

const str = (f: FormData, k: string) => String(f.get(k) ?? '').trim();

/** „727 964 649“, „+420 727964649“ → „+420727964649“ */
function normalizePhone(input: string): string {
  const digits = input.replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) return digits;
  if (digits.startsWith('00')) return `+${digits.slice(2)}`;
  return `+420${digits}`;
}

export async function saveSite(_prev: Result, f: FormData): Promise<Result> {
  await requireAdmin();
  try {
    const phone = normalizePhone(str(f, 'phone'));
    if (!/^\+\d{9,15}$/.test(phone)) return errResult('Telefon zadejte jako 9místné číslo nebo s předvolbou, např. 727 964 649.');
    const email = str(f, 'email');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return errResult('Zkontrolujte e-mail.');
    const ico = str(f, 'ico');
    if (ico && !/^\d{8}$/.test(ico)) return errResult('IČO musí mít 8 číslic.');
    const siteUrl = str(f, 'siteUrl').replace(/\/+$/, '');
    const mapUrl = str(f, 'mapUrl');
    for (const u of [siteUrl, mapUrl]) if (u && !/^https?:\/\//.test(u)) return errResult('Odkazy musí začínat https://');

    must(
      await db()
        .from('site')
        .upsert({
          id: 1,
          company_name: str(f, 'companyName'),
          tagline: str(f, 'tagline'),
          ico,
          phone,
          email,
          address: str(f, 'address'),
          map_url: mapUrl,
          site_url: siteUrl,
          surcharge_note: str(f, 'surchargeNote'),
        })
        .select('id'),
    );
    revalidatePath('/', 'layout');
    return okResult();
  } catch (e) {
    return errResult(e);
  }
}
