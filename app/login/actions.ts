'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { checkPassword, createSessionToken, SESSION_COOKIE } from '@/lib/auth';

// jednoduché brzdění zkoušení hesel (na jedné instanci serveru)
const attempts = new Map<string, { count: number; until: number }>();

export async function login(_prev: string | null, form: FormData): Promise<string | null> {
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  const a = attempts.get(ip);
  if (a && a.until > Date.now()) return 'Příliš mnoho pokusů. Zkuste to za chvíli znovu.';

  const password = String(form.get('password') ?? '');
  if (!checkPassword(password)) {
    const count = (a?.count ?? 0) + 1;
    attempts.set(ip, { count, until: count >= 5 ? Date.now() + 5 * 60 * 1000 : 0 });
    await new Promise((r) => setTimeout(r, 600));
    return 'Nesprávné heslo.';
  }
  attempts.delete(ip);

  const { token, expires } = await createSessionToken();
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires,
  });

  const next = String(form.get('next') ?? '/');
  redirect(next.startsWith('/') && !next.startsWith('//') ? next : '/');
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect('/login');
}
