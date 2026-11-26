import type { Metadata } from 'next';
import ActionForm from '@/components/ActionForm';
import PageHeader from '@/components/PageHeader';
import { getSiteInfo } from '@/lib/db';
import { saveSite } from './actions';

export const metadata: Metadata = { title: 'Firma a kontakty' };

export default async function FirmaPage() {
  const s = await getSiteInfo();
  const local = s.phone.replace(/^\+420/, '').replace(/(\d{3})(?=\d)/g, '$1 ');

  return (
    <>
      <PageHeader title="Firma a kontakty" description="Údaje v hlavičce, patičce, na stránce Kontakty a ve formulářích." />
      <ActionForm action={saveSite} className="card p-5 md:p-6">
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="label" htmlFor="companyName">Název firmy</label>
            <input id="companyName" name="companyName" className="input" defaultValue={s.companyName} required />
          </div>
          <div>
            <label className="label" htmlFor="ico">IČO</label>
            <input id="ico" name="ico" className="input" defaultValue={s.ico} inputMode="numeric" />
          </div>
          <div>
            <label className="label" htmlFor="phone">Telefon</label>
            <input id="phone" name="phone" className="input" defaultValue={local} inputMode="tel" required />
            <span className="hint">Bez předvolby se doplní +420.</span>
          </div>
          <div>
            <label className="label" htmlFor="email">E-mail</label>
            <input id="email" name="email" type="email" className="input" defaultValue={s.email} required />
          </div>
          <div>
            <label className="label" htmlFor="address">Adresa dílny</label>
            <input id="address" name="address" className="input" defaultValue={s.address} />
          </div>
          <div>
            <label className="label" htmlFor="mapUrl">Odkaz na mapu</label>
            <input id="mapUrl" name="mapUrl" className="input" defaultValue={s.mapUrl} placeholder="https://maps.google.com/…" />
          </div>
          <div className="md:col-span-2">
            <label className="label" htmlFor="tagline">Popisek v patičce</label>
            <input id="tagline" name="tagline" className="input" defaultValue={s.tagline} />
          </div>
          <div className="md:col-span-2">
            <label className="label" htmlFor="surchargeNote">Poznámka o příplatku (ceník)</label>
            <textarea id="surchargeNote" name="surchargeNote" className="input" rows={3} defaultValue={s.surchargeNote} />
          </div>
          <div className="md:col-span-2">
            <label className="label" htmlFor="siteUrl">Adresa webu</label>
            <input id="siteUrl" name="siteUrl" className="input" defaultValue={s.siteUrl} placeholder="https://www.itstime.cz" />
            <span className="hint">Používá se pro sdílení na sociálních sítích a vyhledávače.</span>
          </div>
        </div>
      </ActionForm>
    </>
  );
}
