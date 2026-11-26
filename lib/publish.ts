import 'server-only';
import { db, must } from './db';

/**
 * Publikace = spuštění nového buildu webu na Netlify (build hook).
 * Web si při buildu stáhne aktuální data z databáze.
 */
export async function triggerPublish(): Promise<{ ok: boolean; message: string }> {
  const hook = process.env.NETLIFY_BUILD_HOOK_URL;
  if (!hook) return { ok: false, message: 'Chybí NETLIFY_BUILD_HOOK_URL – publikace není nastavená.' };

  const res = await fetch(hook, { method: 'POST', body: '{}', headers: { 'Content-Type': 'application/json' } });
  if (!res.ok) return { ok: false, message: `Netlify odmítl spustit build (HTTP ${res.status}).` };

  must(await db().from('meta').update({ published_at: new Date().toISOString() }).eq('id', 1).select());
  return { ok: true, message: 'Build webu spuštěn. Změny budou online zhruba za 1–2 minuty.' };
}
