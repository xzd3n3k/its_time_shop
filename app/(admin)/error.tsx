'use client';

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="card p-6">
      <h1 className="mb-2 text-xl">Něco se pokazilo</h1>
      <p className="mb-4 text-muted">{error.message || 'Nepodařilo se načíst data.'}</p>
      <button className="btn btn-primary" onClick={reset}>Zkusit znovu</button>
    </div>
  );
}
