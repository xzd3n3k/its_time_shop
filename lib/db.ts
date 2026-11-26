import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  CategoryLayout,
  GalleryPhoto,
  OpeningHours,
  Service,
  ServiceCategory,
  ServiceGroup,
  ServiceRules,
  SitePromise,
  Stat,
} from './types';

/** Supabase klient se service_role klíčem – jen na serveru (server actions, server komponenty). */
let client: SupabaseClient | null = null;
export function db(): SupabaseClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Chybí NEXT_PUBLIC_SUPABASE_URL nebo SUPABASE_SERVICE_ROLE_KEY.');
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

/** vyhodí srozumitelnou chybu, pokud Supabase vrátí error */
export function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

// ---------------------------------------------------------------------------
// Řádky v DB (snake_case) ↔ model aplikace (camelCase, stejný jako na webu)
// ---------------------------------------------------------------------------

export interface SiteRow {
  id: number;
  company_name: string;
  tagline: string;
  ico: string;
  phone: string;
  email: string;
  address: string;
  map_url: string;
  site_url: string;
  surcharge_note: string;
  hero_mosaic: string[];
  home_work: string[];
}

export interface SiteInfo {
  companyName: string;
  tagline: string;
  ico: string;
  phone: string;
  email: string;
  address: string;
  mapUrl: string;
  siteUrl: string;
  surchargeNote: string;
  heroMosaic: string[];
  homeWork: string[];
}

export const siteFromRow = (r: SiteRow): SiteInfo => ({
  companyName: r.company_name,
  tagline: r.tagline,
  ico: r.ico,
  phone: r.phone,
  email: r.email,
  address: r.address,
  mapUrl: r.map_url,
  siteUrl: r.site_url,
  surchargeNote: r.surcharge_note,
  heroMosaic: r.hero_mosaic ?? [],
  homeWork: r.home_work ?? [],
});

export const hoursFromRow = (r: Record<string, unknown>): OpeningHours => ({
  id: String(r.id),
  days: String(r.days),
  time: String(r.time),
  sortOrder: Number(r.sort_order),
});

export const statFromRow = (r: Record<string, unknown>): Stat => ({
  id: String(r.id),
  value: Number(r.value),
  decimals: Number(r.decimals),
  suffix: String(r.suffix ?? ''),
  label: String(r.label),
  sortOrder: Number(r.sort_order),
});

export const promiseFromRow = (r: Record<string, unknown>): SitePromise => ({
  id: String(r.id),
  title: String(r.title),
  text: String(r.text ?? ''),
  sortOrder: Number(r.sort_order),
});

export interface CategoryRow {
  id: string;
  name: string;
  nav_label: string;
  order_title: string;
  layout: CategoryLayout;
  teaser_text: string | null;
  sort_order: number;
  order_sort_order: number;
}
export const categoryFromRow = (r: CategoryRow): ServiceCategory => ({
  id: r.id,
  name: r.name,
  navLabel: r.nav_label,
  orderTitle: r.order_title,
  layout: r.layout,
  teaser: r.teaser_text ? { text: r.teaser_text } : null,
  sortOrder: r.sort_order,
  orderSortOrder: r.order_sort_order,
});
export const categoryToRow = (c: ServiceCategory): CategoryRow => ({
  id: c.id,
  name: c.name,
  nav_label: c.navLabel,
  order_title: c.orderTitle,
  layout: c.layout,
  teaser_text: c.teaser?.text || null,
  sort_order: c.sortOrder,
  order_sort_order: c.orderSortOrder,
});

export interface GroupRow {
  id: string;
  category_id: string;
  title: string;
  description: string;
  origin_badge: string | null;
  sort_order: number;
}
export const groupFromRow = (r: GroupRow): ServiceGroup => ({
  id: r.id,
  categoryId: r.category_id,
  title: r.title,
  description: r.description,
  originBadge: r.origin_badge,
  sortOrder: r.sort_order,
});
export const groupToRow = (g: ServiceGroup): GroupRow => ({
  id: g.id,
  category_id: g.categoryId,
  title: g.title,
  description: g.description,
  origin_badge: g.originBadge || null,
  sort_order: g.sortOrder,
});

export interface ServiceRow {
  id: string;
  category_id: string;
  group_id: string | null;
  name: string;
  order_label: string | null;
  order_note: string | null;
  description: string;
  features: string[];
  price_min: number;
  price_max: number;
  price_on_request: boolean;
  price_note: string | null;
  badge: string | null;
  ribbon: Service['ribbon'];
  promo: Service['promo'];
  feature: Service['feature'];
  pricing_title: string | null;
  show_in_pricing: boolean;
  show_in_order: boolean;
  rules: Partial<ServiceRules> | null;
  sort_order: number;
}

export const emptyRules = (): ServiceRules => ({
  isPackage: false,
  requiresPackage: false,
  excludes: [],
  blockedBy: [],
  blockedNote: null,
  upgrade: null,
});

export const serviceFromRow = (r: ServiceRow): Service => ({
  id: r.id,
  categoryId: r.category_id,
  groupId: r.group_id,
  name: r.name,
  orderLabel: r.order_label,
  orderNote: r.order_note,
  description: r.description ?? '',
  features: r.features ?? [],
  price: { min: r.price_min, max: r.price_max, onRequest: r.price_on_request, note: r.price_note },
  badge: r.badge,
  ribbon: r.ribbon,
  promo: r.promo,
  feature: r.feature,
  pricingTitle: r.pricing_title,
  showInPricing: r.show_in_pricing,
  showInOrder: r.show_in_order,
  rules: { ...emptyRules(), ...(r.rules ?? {}) },
  sortOrder: r.sort_order,
});

export const serviceToRow = (s: Service): ServiceRow => ({
  id: s.id,
  category_id: s.categoryId,
  group_id: s.groupId || null,
  name: s.name,
  order_label: s.orderLabel || null,
  order_note: s.orderNote || null,
  description: s.description,
  features: s.features,
  price_min: s.price.min,
  price_max: s.price.max,
  price_on_request: s.price.onRequest,
  price_note: s.price.note || null,
  badge: s.badge || null,
  ribbon: s.ribbon,
  promo: s.promo,
  feature: s.feature,
  pricing_title: s.pricingTitle || null,
  show_in_pricing: s.showInPricing,
  show_in_order: s.showInOrder,
  rules: s.rules,
  sort_order: s.sortOrder,
});

export const photoFromRow = (r: Record<string, unknown>): GalleryPhoto => ({
  id: String(r.id),
  title: String(r.title),
  alt: String(r.alt ?? ''),
  src: String(r.src),
  widths: (r.widths as number[]) ?? [],
  width: Number(r.width),
  height: Number(r.height),
  published: Boolean(r.published),
  sortOrder: Number(r.sort_order),
});

// ---------------------------------------------------------------------------
// Čtení
// ---------------------------------------------------------------------------

export async function getSiteInfo(): Promise<SiteInfo> {
  const row = must(await db().from('site').select('*').eq('id', 1).maybeSingle()) as SiteRow | null;
  return row
    ? siteFromRow(row)
    : { companyName: '', tagline: '', ico: '', phone: '', email: '', address: '', mapUrl: '', siteUrl: '', surchargeNote: '', heroMosaic: [], homeWork: [] };
}

export async function getHours() {
  return (must(await db().from('opening_hours').select('*').order('sort_order')) as Record<string, unknown>[]).map(hoursFromRow);
}
export async function getStats() {
  return (must(await db().from('stats').select('*').order('sort_order')) as Record<string, unknown>[]).map(statFromRow);
}
export async function getPromises() {
  return (must(await db().from('promises').select('*').order('sort_order')) as Record<string, unknown>[]).map(promiseFromRow);
}
export async function getCategories() {
  return (must(await db().from('service_categories').select('*').order('sort_order')) as CategoryRow[]).map(categoryFromRow);
}
export async function getGroups() {
  return (must(await db().from('service_groups').select('*').order('sort_order')) as GroupRow[]).map(groupFromRow);
}
export async function getServices() {
  return (must(await db().from('services').select('*').order('sort_order')) as ServiceRow[]).map(serviceFromRow);
}
export async function getService(id: string) {
  const row = must(await db().from('services').select('*').eq('id', id).maybeSingle()) as ServiceRow | null;
  return row ? serviceFromRow(row) : null;
}
export async function getPhotos() {
  return (must(await db().from('gallery_photos').select('*').order('sort_order')) as Record<string, unknown>[]).map(photoFromRow);
}

export interface PublishState {
  contentUpdatedAt: string;
  publishedAt: string | null;
  dirty: boolean;
}
export async function getPublishState(): Promise<PublishState> {
  const m = must(await db().from('meta').select('*').eq('id', 1).maybeSingle()) as {
    content_updated_at: string;
    published_at: string | null;
  } | null;
  const updated = m?.content_updated_at ?? new Date(0).toISOString();
  const published = m?.published_at ?? null;
  return { contentUpdatedAt: updated, publishedAt: published, dirty: !published || new Date(updated) > new Date(published) };
}
