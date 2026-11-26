export type Result = { ok: boolean; message: string; at: number } | null;

export const okResult = (message = 'Uloženo.'): Result => ({ ok: true, message, at: Date.now() });
export const errResult = (e: unknown): Result => ({
  ok: false,
  message: e instanceof Error ? e.message : typeof e === 'string' ? e : 'Něco se pokazilo.',
  at: Date.now(),
});
