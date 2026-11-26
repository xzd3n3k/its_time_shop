'use server';

import { required, saveList } from '@/lib/lists';
import type { Result } from '@/lib/result';

export async function saveHours(_prev: Result, form: FormData): Promise<Result> {
  return saveList('opening_hours', form, 'days', (r) => ({
    days: required(r.days, 'Dny'),
    time: required(r.time, 'Čas'),
  }));
}

export async function saveStats(_prev: Result, form: FormData): Promise<Result> {
  return saveList('stats', form, 'label', (r) => {
    const value = Number(String(r.value).replace(',', '.'));
    if (!Number.isFinite(value)) throw new Error('Hodnota musí být číslo.');
    const decimals = r.decimals === '' || r.decimals === undefined ? 0 : Number(r.decimals);
    if (!Number.isInteger(decimals) || decimals < 0 || decimals > 3) throw new Error('Desetinná místa: 0 až 3.');
    return { value, decimals, suffix: (r.suffix ?? '').trim(), label: required(r.label, 'Popisek') };
  });
}

export async function savePromises(_prev: Result, form: FormData): Promise<Result> {
  return saveList('promises', form, 'title', (r) => ({
    title: required(r.title, 'Nadpis'),
    text: (r.text ?? '').trim(),
  }));
}
