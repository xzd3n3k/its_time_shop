import type { Metadata } from 'next';
import LoginForm from './LoginForm';

export const metadata: Metadata = { title: 'Přihlášení' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <div className="card w-full max-w-sm p-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="It's Time" width={104} height={72} className="mx-auto mb-4 h-[72px] w-auto" />
        <h1 className="mb-1 text-center text-2xl">Správa webu</h1>
        <p className="mb-6 text-center text-sm text-muted">itstime.cz</p>
        <LoginForm next={next ?? '/'} />
      </div>
    </main>
  );
}
