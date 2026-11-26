/**
 * Přihlášení do adminu: jedno heslo (ADMIN_PASSWORD) → podepsaná HTTP-only cookie.
 * Token = "<expirace>.<HMAC-SHA256(expirace)>", podpis klíčem SESSION_SECRET.
 * Používá Web Crypto, takže funguje v proxy.ts i v server actions.
 */
export const SESSION_COOKIE = 'itstime_admin';
export const SESSION_DAYS = 14;

const enc = new TextEncoder();

/**
 * Klíč pro podpis cookie: SESSION_SECRET, jinak odvozený ze SUPABASE_SERVICE_ROLE_KEY
 * (ten je tajný a na serveru vždy k dispozici – nemusí se nastavovat další proměnná).
 * Změna hesla do adminu zneplatní všechna přihlášení (heslo je součástí klíče).
 */
function secret(): string {
  const s = process.env.SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!s || s.length < 32) throw new Error('Chybí SESSION_SECRET (nebo SUPABASE_SERVICE_ROLE_KEY).');
  return `${s}|${process.env.ADMIN_PASSWORD ?? ''}`;
}

async function hmac(data: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  // base64url bez Bufferu (proxy může běžet v edge runtime)
  let bin = '';
  for (const b of new Uint8Array(sig)) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** porovnání bez úniku informace přes čas */
function safeEqual(a: string, b: string): boolean {
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  let diff = ab.length ^ bb.length;
  for (let i = 0; i < Math.max(ab.length, bb.length); i++) diff |= (ab[i] ?? 0) ^ (bb[i] ?? 0);
  return diff === 0;
}

export async function createSessionToken(): Promise<{ token: string; expires: Date }> {
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  const exp = String(expires.getTime());
  return { token: `${exp}.${await hmac(exp)}`, expires };
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const [exp, sig] = token.split('.');
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
  try {
    return safeEqual(sig, await hmac(exp));
  } catch {
    return false;
  }
}

export function checkPassword(input: string): boolean {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) throw new Error('Chybí ADMIN_PASSWORD.');
  return safeEqual(input, pw);
}
