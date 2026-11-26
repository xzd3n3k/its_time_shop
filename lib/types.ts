/**
 * Datový model obsahu webu (kopie its_time/src/lib/content/types.ts – udržovat shodně).
 *
 * Typy odpovídají budoucím tabulkám v databázi (admin panel):
 *   site (1 řádek), opening_hours, stats, promises,
 *   service_categories, service_groups, services, gallery_photos.
 * Vztahy jsou přes `id` (string slug), pořadí přes `sortOrder`.
 */

// ---------------------------------------------------------------------------
// Firma a kontakty
// ---------------------------------------------------------------------------

export interface OpeningHours {
  id: string;
  days: string; // „Pondělí – Pátek“
  time: string; // „8:00 – 18:00“ nebo „Po domluvě“
  sortOrder: number;
}

export interface Stat {
  id: string;
  value: number;
  decimals: number; // 5.0 → 1
  suffix: string; // „+“
  label: string;
  sortOrder: number;
}

export interface SitePromise {
  id: string;
  title: string;
  text: string;
  sortOrder: number;
}

export interface Site {
  companyName: string;
  tagline: string; // „Detailingová služba v Brně-Chrlicích.“
  ico: string;
  phone: string; // E.164: +420727964649
  email: string;
  address: string;
  mapUrl: string;
  siteUrl: string;
  /** poznámka o příplatku (SUV/MPV) – ceník a objednávka */
  surchargeNote: string;
  hours: OpeningHours[];
  stats: Stat[];
  promises: SitePromise[];
  /** id fotek z galerie pro hexagonovou mozaiku na úvodu (7 pozic, prostřední je logo) */
  heroMosaic: string[];
  /** id fotek pro sekci „Naše práce“ na úvodu */
  homeWork: string[];
}

// ---------------------------------------------------------------------------
// Služby
// ---------------------------------------------------------------------------

/** jak se kategorie vykreslí v ceníku */
export type CategoryLayout = 'packages' | 'feature' | 'addons' | 'groups' | 'voucher';

export interface ServiceCategory {
  id: string; // zároveň kotva v ceníku (#myti)
  name: string; // nadpis sekce v ceníku
  navLabel: string; // „Přejít na:“ v ceníku
  orderTitle: string; // nadpis skupiny ve formuláři objednávky
  layout: CategoryLayout;
  /** karta na úvodní stránce („Co pro vaše auto děláme“); null = nezobrazovat */
  teaser: { text: string } | null;
  sortOrder: number; // pořadí v ceníku
  orderSortOrder: number; // pořadí ve formuláři objednávky
}

/** podskupina v rámci kategorie (např. Péče o lak → Leštění / Keramika) */
export interface ServiceGroup {
  id: string;
  categoryId: string;
  title: string;
  description: string;
  originBadge: string | null; // „Jižní Korea“
  sortOrder: number;
}

export interface ServicePrice {
  min: number;
  max: number; // = min u pevné ceny
  onRequest: boolean; // „dle domluvy“ (dárkový poukaz)
  note: string | null; // „Cena podle stavu“
}

export interface ServiceRules {
  /** služba je balíček, ke kterému lze přidat doplňky (Interiér, Venek i vnitřek) */
  isPackage: boolean;
  /** doplněk – jen s některým balíčkem */
  requiresPackage: boolean;
  /** zaškrtnutí této služby odškrtne uvedené */
  excludes: string[];
  /** služba je nedostupná, pokud je vybraná některá z uvedených */
  blockedBy: string[];
  blockedNote: string | null;
  /** s vybranou službou `with` se z této služby stává příplatek */
  upgrade: { with: string; label: string; price: number; note: string } | null;
}

export interface Service {
  id: string; // zároveň ?sluzba= v objednávce
  categoryId: string;
  groupId: string | null;
  name: string;
  /** název ve formuláři objednávky, pokud se liší („Keramická ochrana laku – základní“) */
  orderLabel: string | null;
  /** zvýrazněná poznámka v objednávce („doporučujeme“) */
  orderNote: string | null;
  description: string;
  features: string[];
  price: ServicePrice;
  badge: string | null; // štítek „Akce“
  ribbon: { text: string; tone: 'red' | 'blue' } | null;
  /** akční nabídka na úvodní stránce */
  promo: { title: string; text: string } | null;
  /** zvýrazněná služba (tmavý blok v ceníku) */
  feature: { kicker: string; subtitle: string; originBadge: string; warranty: string } | null;
  /** titulek karty v ceníku, pokud se liší od názvu („Darujte lesk“) */
  pricingTitle: string | null;
  showInPricing: boolean;
  showInOrder: boolean;
  rules: ServiceRules;
  sortOrder: number;
}

export interface Catalog {
  categories: ServiceCategory[];
  groups: ServiceGroup[];
  services: Service[];
}

// ---------------------------------------------------------------------------
// Galerie
// ---------------------------------------------------------------------------

export interface GalleryPhoto {
  id: string;
  title: string; // „Audi A7“
  alt: string;
  /** základ cesty, soubory jsou `${src}-${w}.webp` pro každou šířku z `widths` */
  src: string;
  widths: number[];
  width: number; // rozměry originálu (poměr stran)
  height: number;
  published: boolean;
  sortOrder: number;
}
