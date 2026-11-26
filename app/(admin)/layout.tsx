import Sidebar from '@/components/Sidebar';
import PublishBar from '@/components/PublishBar';
import { getPublishState, getSiteInfo } from '@/lib/db';
import { dateTime } from '@/lib/format';

// admin vždy čte aktuální data z databáze
export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const [state, site] = await Promise.all([getPublishState(), getSiteInfo()]);
  return (
    <div className="md:flex">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <PublishBar dirty={state.dirty} publishedAt={dateTime(state.publishedAt)} siteUrl={site.siteUrl} />
        <main className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
