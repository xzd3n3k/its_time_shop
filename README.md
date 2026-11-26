# It's Time – admin panel webu itstime.cz

Správa obsahu webu [itstime.cz](https://www.itstime.cz) (repo `its_time`): služby a ceník, pravidla
objednávky, kategorie, galerie, fotky na úvodu, kontakty, otevírací doba, čísla a „tři jistoty“.

**Stack:** Next.js 16 (App Router, server actions) · Tailwind CSS v4 · Supabase (Postgres + Storage) · sharp

## Jak to funguje

```
admin (Vercel) ──zápis──▶ Supabase ◀──čtení při buildu── web (Netlify, statický SvelteKit)
      │                                                       ▲
      └──── „Publikovat na web“ → Netlify build hook ─────────┘
```

- Admin zapisuje přes `service_role` klíč (jen na serveru, v server actions).
- Web si data stáhne **při buildu** (veřejný `anon` klíč, jen čtení) a zůstává rychlý a statický.
- Změny se na web dostanou po kliknutí na **Publikovat na web** (spustí build na Netlify, ~1–2 min).
  Lišta nahoře hlídá, jestli jsou v databázi nepublikované změny.
- Fotky: nahrávají se do Supabase Storage (bucket `gallery`); admin je otočí podle EXIF a vytvoří
  WebP varianty 480/960/1600 px. Velké fotky se před odesláním zmenší už v prohlížeči.

## Nasazení (jednorázově)

1. **Supabase** – nový projekt → SQL Editor → spustit `supabase/schema.sql`, potom `supabase/seed.sql`
   (seed = aktuální obsah webu; přegenerování: `npm run seed:generate`).
2. **Vercel** (projekt `its-time-shop`) – Environment Variables podle `.env.example`:
   `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PASSWORD`, `NETLIFY_BUILD_HOOK_URL`
   (volitelně `SESSION_SECRET`, `NEXT_PUBLIC_SITE_URL`). Pak deploy.
3. **Netlify** (web) – Build hooks → vytvořit hook (URL → `NETLIFY_BUILD_HOOK_URL` výše);
   Environment variables → `SUPABASE_URL` a `SUPABASE_ANON_KEY` (anon/public klíč).

## Vývoj

```sh
npm install
cp .env.example .env.local   # vyplnit
npm run dev                  # http://localhost:3000
npm run typecheck
npm run build
```

## Struktura

| Cesta | Obsah |
| --- | --- |
| `supabase/schema.sql` | Tabulky, RLS (veřejné čtení), trigger nepublikovaných změn, bucket na fotky |
| `supabase/seed.sql` | Výchozí obsah (generuje `scripts/generate-seed.mjs` z JSON v repu webu) |
| `lib/types.ts` | Datový model – **shodný** s `its_time/src/lib/content/types.ts` |
| `lib/db.ts` | Supabase klient + mapování řádků (snake_case) ↔ model (camelCase) |
| `lib/auth.ts`, `proxy.ts`, `lib/session.ts` | Přihlášení heslem, podepsaná HTTP-only cookie (14 dní) |
| `lib/images.ts` | Zpracování fotek (sharp) a nahrání do Storage |
| `lib/publish.ts` | Netlify build hook |
| `app/(admin)/…` | Stránky adminu a jejich server actions |

Pravidla objednávky (vylučuje se s, nelze s, doplněk jen k balíčku, příplatková varianta) se nastavují
u každé služby; „vylučuje se s“ se automaticky drží oboustranně a při smazání služby se odkazy na ni
z pravidel ostatních služeb odstraní.
