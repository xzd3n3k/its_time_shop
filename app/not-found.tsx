import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <div className="card max-w-sm p-8 text-center">
        <h1 className="mb-2 text-2xl">Stránka nenalezena</h1>
        <p className="mb-6 text-muted">Tahle stránka v adminu neexistuje.</p>
        <Link href="/" className="btn btn-primary">Zpět na přehled</Link>
      </div>
    </main>
  );
}
