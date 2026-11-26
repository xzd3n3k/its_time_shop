-- =============================================================================
-- It's Time – obsah webu itstime.cz (spravuje admin panel)
--
-- Čtení: veřejné (anon klíč) – web si data stáhne při buildu.
-- Zápis: jen admin panel přes service_role klíč (RLS ho obchází).
-- Idempotentní: lze spustit opakovaně.
-- =============================================================================

-- ---------------------------------------------------------------- firma / web
create table if not exists site (
  id int primary key default 1 check (id = 1),
  company_name text not null default '',
  tagline text not null default '',
  ico text not null default '',
  phone text not null default '',          -- E.164: +420727964649
  email text not null default '',
  address text not null default '',
  map_url text not null default '',
  site_url text not null default '',
  surcharge_note text not null default '',
  hero_mosaic text[] not null default '{}', -- id fotek pro mozaiku na úvodu
  home_work text[] not null default '{}'    -- id fotek pro „Naše práce“
);

create table if not exists opening_hours (
  id text primary key,
  days text not null,
  time text not null,
  sort_order int not null default 0
);

create table if not exists stats (
  id text primary key,
  value numeric not null,
  decimals int not null default 0 check (decimals between 0 and 3),
  suffix text not null default '',
  label text not null,
  sort_order int not null default 0
);

create table if not exists promises (
  id text primary key,
  title text not null,
  text text not null default '',
  sort_order int not null default 0
);

-- ---------------------------------------------------------------- služby
create table if not exists service_categories (
  id text primary key,                     -- zároveň kotva v ceníku (#myti)
  name text not null,
  nav_label text not null,
  order_title text not null,
  layout text not null check (layout in ('packages', 'feature', 'addons', 'groups', 'voucher')),
  teaser_text text,                        -- null = bez karty na úvodu
  sort_order int not null default 0,
  order_sort_order int not null default 0
);

create table if not exists service_groups (
  id text primary key,
  category_id text not null references service_categories (id) on delete cascade,
  title text not null,
  description text not null default '',
  origin_badge text,
  sort_order int not null default 0
);

create table if not exists services (
  id text primary key,                     -- zároveň ?sluzba= v objednávce
  category_id text not null references service_categories (id) on delete restrict,
  group_id text references service_groups (id) on delete set null,
  name text not null,
  order_label text,
  order_note text,
  description text not null default '',
  features text[] not null default '{}',
  price_min int not null default 0 check (price_min >= 0),
  price_max int not null default 0 check (price_max >= price_min),
  price_on_request boolean not null default false,
  price_note text,
  badge text,
  ribbon jsonb,                            -- { text, tone: red|blue }
  promo jsonb,                             -- { title, text }
  feature jsonb,                           -- { kicker, subtitle, originBadge, warranty }
  pricing_title text,
  show_in_pricing boolean not null default true,
  show_in_order boolean not null default true,
  rules jsonb not null default '{}',       -- { isPackage, requiresPackage, excludes[], blockedBy[], blockedNote, upgrade }
  sort_order int not null default 0
);
create index if not exists services_category_idx on services (category_id, sort_order);

-- ---------------------------------------------------------------- galerie
create table if not exists gallery_photos (
  id text primary key,
  title text not null,
  alt text not null default '',
  src text not null,                       -- základ cesty; soubory jsou `${src}-${w}.webp`
  widths int[] not null default '{}',
  width int not null,
  height int not null,
  published boolean not null default true,
  sort_order int not null default 0
);

-- ---------------------------------------------------------------- stav publikace
create table if not exists meta (
  id int primary key default 1 check (id = 1),
  content_updated_at timestamptz not null default now(),
  published_at timestamptz
);
insert into meta (id) values (1) on conflict do nothing;

create or replace function touch_content() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update meta set content_updated_at = now() where id = 1;
  return null;
end $$;

do $$
declare t text;
begin
  foreach t in array array['site', 'opening_hours', 'stats', 'promises', 'service_categories',
                           'service_groups', 'services', 'gallery_photos']
  loop
    execute format('drop trigger if exists %I_touch on %I', t, t);
    execute format('create trigger %I_touch after insert or update or delete on %I
                    for each statement execute function touch_content()', t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------- RLS
do $$
declare t text;
begin
  foreach t in array array['site', 'opening_hours', 'stats', 'promises', 'service_categories',
                           'service_groups', 'services', 'gallery_photos']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists public_read on %I', t);
    execute format('create policy public_read on %I for select using (true)', t);
  end loop;
end $$;
alter table meta enable row level security; -- bez veřejných politik

-- ---------------------------------------------------------------- úložiště fotek
insert into storage.buckets (id, name, public)
values ('gallery', 'gallery', true)
on conflict (id) do update set public = true;
