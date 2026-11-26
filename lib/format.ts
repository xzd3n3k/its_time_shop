const NBSP = ' ';
const num = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);

export function kc(n: number): string {
  return `${num(n)}${NBSP}Kč`;
}

export function priceLabel(p: { min: number; max: number; onRequest: boolean }): string {
  if (p.onRequest) return 'dle domluvy';
  if (p.max === 0) return 'zdarma';
  return p.min === p.max ? kc(p.min) : `${num(p.min)} – ${num(p.max)}${NBSP}Kč`;
}

export function dateTime(iso: string | null): string {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('cs-CZ', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Prague' }).format(new Date(iso));
}

/** URL fotky: relativní cesty (fotky uložené přímo na webu) doplní adresou webu */
export function photoUrl(src: string, width: number): string {
  const site = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.itstime.cz';
  const base = /^https?:\/\//.test(src) ? src : `${site}${src}`;
  return `${base}-${width}.webp`;
}
