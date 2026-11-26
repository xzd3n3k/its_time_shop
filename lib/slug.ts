/** „Keramická ochrana laku“ → „keramicka-ochrana-laku“ */
export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'polozka';
}

/** unikátní slug vůči existujícím id */
export function uniqueSlug(input: string, taken: Iterable<string>): string {
  const set = new Set(taken);
  const base = slugify(input);
  if (!set.has(base)) return base;
  for (let i = 2; ; i++) if (!set.has(`${base}-${i}`)) return `${base}-${i}`;
}
