// Vygeneruje supabase/seed.sql z JSON obsahu webu (repo its_time).
// Použití: node scripts/generate-seed.mjs [cesta k its_time]   (výchozí ../its_time)
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const web = resolve(root, process.argv[2] ?? '../its_time');
const read = (f) => JSON.parse(readFileSync(resolve(web, 'src/lib/content/data', f), 'utf8'));

const site = read('site.json');
const catalog = read('catalog.json');
const gallery = read('gallery.json');

const q = (v) => {
  if (v === null || v === undefined) return 'null';
  if (typeof v === 'number') return String(v);
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  return `'${String(v).replace(/'/g, "''")}'`;
};
const arr = (a, type = 'text') => (a?.length ? `array[${a.map(q).join(', ')}]::${type}[]` : `'{}'::${type}[]`);
const json = (v) => (v === null || v === undefined ? 'null' : `${q(JSON.stringify(v))}::jsonb`);

const out = [];
const add = (s) => out.push(s);

add('-- Vygenerováno skriptem scripts/generate-seed.mjs – obsah webu ke dni ' + new Date().toISOString().slice(0, 10));
add('begin;');
add('truncate services, service_groups, service_categories, opening_hours, stats, promises, gallery_photos;');
add('delete from site;');

add(`insert into site (id, company_name, tagline, ico, phone, email, address, map_url, site_url, surcharge_note, hero_mosaic, home_work) values (1, ${[
  site.companyName, site.tagline, site.ico, site.phone, site.email, site.address, site.mapUrl, site.siteUrl, site.surchargeNote,
].map(q).join(', ')}, ${arr(site.heroMosaic)}, ${arr(site.homeWork)});`);

for (const h of site.hours) add(`insert into opening_hours (id, days, time, sort_order) values (${[h.id, h.days, h.time, h.sortOrder].map(q).join(', ')});`);
for (const s of site.stats) add(`insert into stats (id, value, decimals, suffix, label, sort_order) values (${[s.id, s.value, s.decimals, s.suffix, s.label, s.sortOrder].map(q).join(', ')});`);
for (const p of site.promises) add(`insert into promises (id, title, text, sort_order) values (${[p.id, p.title, p.text, p.sortOrder].map(q).join(', ')});`);

for (const c of catalog.categories)
  add(`insert into service_categories (id, name, nav_label, order_title, layout, teaser_text, sort_order, order_sort_order) values (${[
    c.id, c.name, c.navLabel, c.orderTitle, c.layout, c.teaser?.text ?? null, c.sortOrder, c.orderSortOrder,
  ].map(q).join(', ')});`);

for (const g of catalog.groups)
  add(`insert into service_groups (id, category_id, title, description, origin_badge, sort_order) values (${[
    g.id, g.categoryId, g.title, g.description, g.originBadge, g.sortOrder,
  ].map(q).join(', ')});`);

for (const s of catalog.services) {
  const rules = {
    isPackage: false, requiresPackage: false, excludes: [], blockedBy: [], blockedNote: null, upgrade: null, ...(s.rules ?? {}),
  };
  add(`insert into services (id, category_id, group_id, name, order_label, order_note, description, features, price_min, price_max, price_on_request, price_note, badge, ribbon, promo, feature, pricing_title, show_in_pricing, show_in_order, rules, sort_order) values (${[
    s.id, s.categoryId, s.groupId ?? null, s.name, s.orderLabel ?? null, s.orderNote ?? null, s.description ?? '',
  ].map(q).join(', ')}, ${arr(s.features ?? [])}, ${[s.price.min, s.price.max, s.price.onRequest ?? false, s.price.note ?? null, s.badge ?? null].map(q).join(', ')}, ${json(s.ribbon ?? null)}, ${json(s.promo ?? null)}, ${json(s.feature ?? null)}, ${q(s.pricingTitle ?? null)}, ${q(s.showInPricing ?? true)}, ${q(s.showInOrder ?? true)}, ${json(rules)}, ${q(s.sortOrder)});`);
}

for (const p of gallery)
  add(`insert into gallery_photos (id, title, alt, src, widths, width, height, published, sort_order) values (${[p.id, p.title, p.alt, p.src].map(q).join(', ')}, ${arr(p.widths, 'int')}, ${[p.width, p.height, p.published, p.sortOrder].map(q).join(', ')});`);

add('update meta set published_at = now(), content_updated_at = now() where id = 1;');
add('commit;');

writeFileSync(resolve(root, 'supabase/seed.sql'), out.join('\n') + '\n');
console.log(`supabase/seed.sql: ${out.length} příkazů (${catalog.services.length} služeb, ${gallery.length} fotek)`);
