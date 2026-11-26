'use client';

import { useActionState } from 'react';
import { login } from './actions';

export default function LoginForm({ next }: { next: string }) {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="password" className="label">Heslo</label>
        <input id="password" name="password" type="password" className="input" autoComplete="current-password" required autoFocus />
      </div>
      {error && <p className="flash-err" role="alert">{error}</p>}
      <button className="btn btn-primary" disabled={pending}>{pending ? 'Přihlašuji…' : 'Přihlásit se'}</button>
    </form>
  );
}
